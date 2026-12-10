
pipeline {
    agent {
        docker {
            image 'node:22-alpine'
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
    }
}
