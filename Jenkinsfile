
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
        ANGULAR_DIST = 'DevOpsUI\\dist\\master-lookup-ui\\browser'

        // IIS deployment directory
        UI_DEPLOY = 'C:\\inetpub\\wwwroot\\MasterLookupFrontend'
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
                    if exist "%WORKSPACE%\\%ANGULAR_DIR%\\dist" (
                        rmdir /s /q "%WORKSPACE%\\%ANGULAR_DIR%\\dist"
                    )
                '''
            }
        }

        stage('Install Angular Dependencies') {
            steps {
                dir('DevOpsUI') {
                    bat 'npm ci'
                }
            }
        }

        stage('Build Angular') {
            steps {
                dir('DevOpsUI') {
                    bat 'npm run build -- --configuration production'
                }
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

        stage('Deploy Angular to IIS') {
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
