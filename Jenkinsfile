
pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        // Angular project directory i.e. DevOpsUI is git repository
        ANGULAR_DIR = 'DevOpsUI'

        // Angular production build output
        ANGULAR_DIST = 'dist\\master-lookup-ui\\browser'

        // IIS deployment directory
        UI_DEPLOY = 'C:\\inetpub\\wwwroot\\MasterLookupFrontend'
		
		// Actual IIS Website Name (check in IIS Manager)
        IIS_SITE_NAME = 'Default'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out Angular Git repository'
                checkout scm
            }
        }

        stage('Clean Workspace') {
            steps {
                echo 'Cleaning previous Angular build'

                bat '''
                    if exist "dist" (
                        rmdir /s /q "dist"
                    )
                '''
            }
        }

        stage('Install Angular Dependencies') {
            steps {
                //dir('%WORKSPACE%') {
                    bat 'npm ci'
                //}
            }
        }

        stage('Build Angular') {
            steps {
                //dir('%WORKSPACE%') {
                    bat 'npm run build -- --configuration production'
                //}
            }
        }

        stage('Validate Angular Build') {
            steps {
                bat '''
                    if not exist "%WORKSPACE%\\%ANGULAR_DIST%\\index.html" (
                        echo ERROR: Angular index.html not found!
                        exit /b 1
                    )

                    echo Angular build validation successful.
                '''
            }
        }

        /*stage('Deploy Angular to IIS') {
            steps {
                bat '''
                    if not exist "%UI_DEPLOY%" (
                        mkdir "%UI_DEPLOY%"
                    )

                    robocopy "%WORKSPACE%\\%ANGULAR_DIST%" "%UI_DEPLOY%" /E /R:2 /W:5

                    if errorlevel 8 (
                        echo ERROR: Angular deployment failed!
                        exit /b 1
                    )

                    echo Angular deployment successful.
                '''
            }
        }*/
		
		stage('Deploy Angular to IIS') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    Import-Module WebAdministration

                    $siteName = $env:IIS_SITE_NAME
                    $source = Join-Path $env:WORKSPACE $env:ANGULAR_DIST
                    $destination = $env:UI_DEPLOY

                    $siteStopped = $false

                    try {
                        # Validate IIS website
                        $site = Get-Website -Name $siteName

                        if ($null -eq $site) {
                            throw "IIS Website not found: $siteName"
                        }

                        # Validate Angular build output
                        if (!(Test-Path "$source\\index.html")) {
                            throw "Angular build output not found: $source"
                        }

                        # Stop IIS Website
                        Write-Host "Stopping IIS Website: $siteName"

                        if ($site.State -eq "Started") {
                            Stop-Website -Name $siteName
                            $siteStopped = $true
                        }

                        Write-Host "IIS Website stopped."

                        # Create deployment directory if not exists
                        if (!(Test-Path $destination)) {
                            New-Item -ItemType Directory -Path $destination -Force | Out-Null
                        }

                        # Publish Angular files
                        Write-Host "Publishing Angular files..."

                        & robocopy "$source" "$destination" /E /R:2 /W:5

                        $copyResult = $LASTEXITCODE

                        if ($copyResult -ge 8) {
                            throw "Robocopy deployment failed. Exit code: $copyResult"
                        }

                        Write-Host "Angular deployment completed successfully."
                    }
                    finally {
                        # Start IIS Website after deployment
                        Write-Host "Starting IIS Website: $siteName"

                        $currentSite = Get-Website -Name $siteName

                        if ($currentSite.State -ne "Started") {
                            Start-Website -Name $siteName
                        }

                        Write-Host "IIS Website is running."
                    }
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Angular deployed successfully!'
        }

        failure {
            echo 'FAILED: Please check Jenkins Console Output.'
        }

        always {
            echo 'Jenkins pipeline execution completed.'
        }
    }
}
