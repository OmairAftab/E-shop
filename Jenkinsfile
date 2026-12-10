pipeline {
    agent {
        docker {
            image 'node:22-alpine'
            args '-v /var/run/docker.sock:/var/run/docker.sock'
        }
    }

    options {
        timestamps()
    }

    stages {
        stage('Stage 1 - GitHub Fetch and Code Linting') {
            steps {
                echo 'Fetching E-shop source code from GitHub...'
                checkout scm

                echo 'Installing frontend dependencies...'
                dir('frontend') {
                    sh 'npm ci --cache /tmp/npm-cache'
                }

                echo 'Running ESLint and generating report...'
                dir('frontend') {
                    sh '''
                        set +e
                        npx eslint src --ext .js,.jsx --format json --output-file eslint-report.json
                        LINT_EXIT=$?
                        set -e

                        node -e "const r=require('./eslint-report.json'); const e=r.reduce((s,f)=>s+f.errorCount,0); const w=r.reduce((s,f)=>s+f.warningCount,0); console.log('Files checked:',r.length); console.log('Errors:',e); console.log('Warnings:',w);"

                        exit $LINT_EXIT
                    '''
                }
            }

            post {
                always {
                    archiveArtifacts artifacts: 'frontend/eslint-report.json',
                                     allowEmptyArchive: true
                }
            }
        }

        stage('Stage 2 - Dependency Installation and Build') {
            steps {
                echo 'Installing backend dependencies...'
                sh 'npm ci --omit=dev --cache /tmp/npm-cache'

                echo 'Building frontend...'
                dir('frontend') {
                    sh 'CI=false npm run build'
                }
            }
        }

        stage('Stage 4 - Selenium Automated Testing') {
            steps {
                echo 'Installing Docker CLI in Jenkins agent...'
                sh 'apk add --no-cache docker-cli'

                echo 'Checking Docker connection...'
                sh 'docker version'

                echo 'Building custom Selenium Docker image...'
                sh 'docker build -t eshop-selenium:${BUILD_NUMBER} selenium'

                echo 'Creating report directory...'
                sh 'mkdir -p "$WORKSPACE/selenium-reports"'

                echo 'Running Selenium tests against deployed E-shop...'
                sh '''
                    docker run --rm \
                        --network app_default \
                        -e BASE_URL=http://eshop-frontend \
                        -v "$WORKSPACE/selenium-reports:/reports" \
                        eshop-selenium:${BUILD_NUMBER}
                '''
            }

            post {
                always {
                    echo 'Publishing Selenium JUnit test results...'
                    junit testResults: 'selenium-reports/report.xml',
                          allowEmptyResults: true

                    echo 'Archiving Selenium XML report...'
                    archiveArtifacts artifacts: 'selenium-reports/report.xml',
                                     allowEmptyArchive: true
                }
            }
        }
    }
}
