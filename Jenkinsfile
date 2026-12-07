pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        // Angular project directory
        ANGULAR_DIR = 'DevOpsUI\\master-lookup-ui'

        // Angular production build output
        ANGULAR_DIST = '%ANGULAR_DIR%\\dist\\master-lookup-ui\\browser'

        UI_DEPLOY = 'C:\\inetpub\\wwwroot\\MasterLookupFrontend'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out Git source code'
                checkout scm
            }
        }

        stage('Clean Workspace') {
            steps {
                bat 'if exist "%ANGULAR_DIR%\\dist" rmdir /s /q "%ANGULAR_DIR%\\dist"'
            }
        }

        stage('Install Angular Dependencies') {
            steps {
                dir('%ANGULAR_DIR%') {
                    bat 'npm ci'
                }
            }
        }

        stage('Build Angular') {
            steps {
                dir('%ANGULAR_DIR%') {
                    bat 'npm run build -- --configuration production'
                }
            }
        }

        stage('Deploy Angular to IIS') {
            steps {
                bat '''
                    if not exist "%ANGULAR_DIST%" (
                        echo Angular distribution folder not found
                        exit /b 1
                    )

                    if not exist "%UI_DEPLOY%" mkdir "%UI_DEPLOY%"

                    robocopy "%ANGULAR_DIST%" "%UI_DEPLOY%" /E /R:2 /W:5

                    if errorlevel 8 exit /b 1
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Angular deployed successfully!'
        }

        failure {
            echo 'FAILED: Please check Jenkins console output.'
        }

        always {
            echo 'Jenkins pipeline execution completed.'
        }
    }
}