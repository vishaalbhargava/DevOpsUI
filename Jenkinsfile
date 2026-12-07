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
    }

    stage('Clean Workspace') {
    steps {
        bat '''
            if exist "dist" rmdir /s /q "dist"
        '''
    		}
	}

	stage('Install Angular Dependencies') {
		steps {
			bat 'npm ci'
		}
	}

	stage('Build Angular') {
		steps {
			bat 'npm run build -- --configuration production'
		}
	}

	stage('Validate Angular Build') {
		steps {
			bat '''
				if not exist "%WORKSPACE%\\dist\\master-lookup-ui\\browser\\index.html" (
					echo ERROR: Angular build output not found!
					exit /b 1
				)
			'''
		}
	}

	stage('Deploy Angular to IIS') {
		steps {
			bat '''
				if not exist "%UI_DEPLOY%" mkdir "%UI_DEPLOY%"

				robocopy "%WORKSPACE%\\dist\\master-lookup-ui\\browser" "%UI_DEPLOY%" /E /R:2 /W:5

				if errorlevel 8 exit /b 1

				echo Angular deployment completed successfully.
			'''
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
