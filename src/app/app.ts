import { JsonPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LookupResponse,
  MasterDetailItem,
  MasterItem,
  SaveMasterRequest,
} from './models/lookup.models';
import { LookupService } from './services/lookup.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, JsonPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly lookupService = inject(LookupService);

  // Masters state
  protected readonly masters = signal<MasterItem[]>([]);
  protected readonly selectedMaster = signal<MasterItem | null>(null);
  protected readonly masterSearch = signal('');
  protected readonly masterActiveOnly = signal(false);
  protected readonly loadingMasters = signal(false);

  // Details state
  protected readonly details = signal<MasterDetailItem[]>([]);
  protected readonly detailSearch = signal('');
  protected readonly detailActiveOnly = signal(false);
  protected readonly loadingDetails = signal(false);

  // Lookup JSON preview
  protected readonly lookupPreview = signal<LookupResponse | null>(null);
  protected readonly showLookupPreview = signal(false);

  // Master form state
  protected readonly showMasterForm = signal(false);
  protected readonly editingMasterId = signal<number | null>(null);
  protected masterForm: SaveMasterRequest = {
    code: '',
    name: '',
    description: '',
    isActive: true,
  };

  // Detail form state
  protected readonly showDetailForm = signal(false);
  protected readonly editingDetailId = signal<number | null>(null);
  protected detailForm = {
    key: '',
    value: '',
    description: '',
    sortOrder: 1,
    isActive: true,
  };

  // Feedback state
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly saving = signal(false);

  protected readonly lookupEndpointUrl = computed(() => {
    const master = this.selectedMaster();
    return master ? `http://localhost:5010/api/lookup/${master.code}` : '';
  });

  ngOnInit(): void {
    this.loadMasters(true);
  }

  protected loadMasters(selectFirstIfNone = false): void {
    this.loadingMasters.set(true);
    this.errorMessage.set(null);

    this.lookupService
      .getMasters(this.masterSearch(), this.masterActiveOnly())
      .subscribe({
        next: (items) => {
          this.masters.set(items);
          this.loadingMasters.set(false);

          const current = this.selectedMaster();
          if (current) {
            const refreshed = items.find((m) => m.id === current.id) ?? null;
            this.selectedMaster.set(refreshed);
            if (refreshed) {
              this.loadDetails(refreshed.id);
            } else {
              this.details.set([]);
            }
          } else if (selectFirstIfNone && items.length > 0) {
            this.selectMaster(items[0]);
          }
        },
        error: (err) => {
          this.loadingMasters.set(false);
          this.showError(this.extractError(err, 'Failed to load masters. Is the .NET API running on port 5010?'));
        },
      });
  }

  protected selectMaster(master: MasterItem): void {
    this.selectedMaster.set(master);
    this.showLookupPreview.set(false);
    this.lookupPreview.set(null);
    this.closeDetailForm();
    this.loadDetails(master.id);
  }

  protected loadDetails(masterId: number): void {
    this.loadingDetails.set(true);
    this.lookupService
      .getMasterDetails(masterId, this.detailSearch(), this.detailActiveOnly())
      .subscribe({
        next: (items) => {
          this.details.set(items);
          this.loadingDetails.set(false);
        },
        error: (err) => {
          this.loadingDetails.set(false);
          this.showError(this.extractError(err, 'Failed to load master details.'));
        },
      });
  }

  protected toggleLookupPreview(): void {
    const master = this.selectedMaster();
    if (!master) return;

    if (this.showLookupPreview()) {
      this.showLookupPreview.set(false);
      return;
    }

    this.lookupService.getLookupByCode(master.code).subscribe({
      next: (res) => {
        this.lookupPreview.set(res);
        this.showLookupPreview.set(true);
      },
      error: (err) => {
        this.showError(this.extractError(err, 'Could not fetch active lookup preview (master may be inactive).'));
      },
    });
  }

  // --- Master CRUD ---
  protected openNewMasterForm(): void {
    this.editingMasterId.set(null);
    this.masterForm = {
      code: '',
      name: '',
      description: '',
      isActive: true,
    };
    this.showMasterForm.set(true);
  }

  protected openEditMasterForm(master: MasterItem, event: Event): void {
    event.stopPropagation();
    this.editingMasterId.set(master.id);
    this.masterForm = {
      code: master.code,
      name: master.name,
      description: master.description ?? '',
      isActive: master.isActive,
    };
    this.showMasterForm.set(true);
  }

  protected closeMasterForm(): void {
    this.showMasterForm.set(false);
    this.editingMasterId.set(null);
  }

  protected saveMaster(): void {
    if (!this.masterForm.code.trim() || !this.masterForm.name.trim()) {
      this.showError('Master Code and Name are required.');
      return;
    }

    this.saving.set(true);
    const id = this.editingMasterId();
    const payload: SaveMasterRequest = {
      code: this.masterForm.code.trim().toUpperCase(),
      name: this.masterForm.name.trim(),
      description: this.masterForm.description?.trim() || null,
      isActive: this.masterForm.isActive,
    };

    const request$ = id
      ? this.lookupService.updateMaster(id, payload)
      : this.lookupService.createMaster(payload);

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.closeMasterForm();
        this.selectedMaster.set(saved);
        this.loadMasters(false);
        this.showSuccess(id ? `Updated master "${saved.name}".` : `Created master "${saved.name}".`);
      },
      error: (err) => {
        this.saving.set(false);
        this.showError(this.extractError(err, 'Failed to save master.'));
      },
    });
  }

  protected deleteMaster(master: MasterItem, event: Event): void {
    event.stopPropagation();
    if (!confirm(`Delete master "${master.name}" (${master.code}) and all its key-value details?`)) {
      return;
    }

    this.lookupService.deleteMaster(master.id).subscribe({
      next: () => {
        if (this.selectedMaster()?.id === master.id) {
          this.selectedMaster.set(null);
          this.details.set([]);
        }
        this.loadMasters(true);
        this.showSuccess(`Deleted master "${master.name}".`);
      },
      error: (err) => {
        this.showError(this.extractError(err, 'Failed to delete master.'));
      },
    });
  }

  // --- Detail CRUD ---
  protected openNewDetailForm(): void {
    const nextOrder =
      this.details().length > 0
        ? Math.max(...this.details().map((d) => d.sortOrder)) + 1
        : 1;

    this.editingDetailId.set(null);
    this.detailForm = {
      key: '',
      value: '',
      description: '',
      sortOrder: nextOrder,
      isActive: true,
    };
    this.showDetailForm.set(true);
  }

  protected openEditDetailForm(detail: MasterDetailItem): void {
    this.editingDetailId.set(detail.id);
    this.detailForm = {
      key: detail.key,
      value: detail.value,
      description: detail.description ?? '',
      sortOrder: detail.sortOrder,
      isActive: detail.isActive,
    };
    this.showDetailForm.set(true);
  }

  protected closeDetailForm(): void {
    this.showDetailForm.set(false);
    this.editingDetailId.set(null);
  }

  protected saveDetail(): void {
    const master = this.selectedMaster();
    if (!master) return;

    if (!this.detailForm.key.trim() || !this.detailForm.value.trim()) {
      this.showError('Key and Value are required.');
      return;
    }

    this.saving.set(true);
    const id = this.editingDetailId();

    const request$ = id
      ? this.lookupService.updateDetail(id, {
          key: this.detailForm.key.trim(),
          value: this.detailForm.value.trim(),
          description: this.detailForm.description?.trim() || null,
          sortOrder: Number(this.detailForm.sortOrder) || 0,
          isActive: this.detailForm.isActive,
        })
      : this.lookupService.createDetail({
          masterId: master.id,
          key: this.detailForm.key.trim(),
          value: this.detailForm.value.trim(),
          description: this.detailForm.description?.trim() || null,
          sortOrder: Number(this.detailForm.sortOrder) || 0,
          isActive: this.detailForm.isActive,
        });

    request$.subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.closeDetailForm();
        this.loadDetails(master.id);
        this.showSuccess(id ? `Updated key "${saved.key}".` : `Added key "${saved.key}".`);
      },
      error: (err) => {
        this.saving.set(false);
        this.showError(this.extractError(err, 'Failed to save detail item.'));
      },
    });
  }

  protected deleteDetail(detail: MasterDetailItem): void {
    const master = this.selectedMaster();
    if (!master) return;
    if (!confirm(`Delete key "${detail.key}" (${detail.value})?`)) {
      return;
    }

    this.lookupService.deleteDetail(detail.id).subscribe({
      next: () => {
        this.loadDetails(master.id);
        this.showSuccess(`Deleted key "${detail.key}".`);
      },
      error: (err) => {
        this.showError(this.extractError(err, 'Failed to delete detail item.'));
      },
    });
  }

  private showError(msg: string): void {
    this.successMessage.set(null);
    this.errorMessage.set(msg);
  }

  private showSuccess(msg: string): void {
    this.errorMessage.set(null);
    this.successMessage.set(msg);
    setTimeout(() => {
      if (this.successMessage() === msg) {
        this.successMessage.set(null);
      }
    }, 3500);
  }

  private extractError(err: unknown, fallback: string): string {
    const e = err as { error?: { message?: string; title?: string } };
    return e?.error?.message || e?.error?.title || fallback;
  }
}
