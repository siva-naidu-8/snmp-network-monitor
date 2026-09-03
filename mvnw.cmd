@REM Maven Wrapper Batch Script
@echo off
setlocal

set MAVEN_VERSION=3.9.6
set MAVEN_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip

set WRAPPER_DIR=%~dp0.mvn\wrapper
set MAVEN_HOME=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%

if exist "%MAVEN_HOME%\bin\mvn.cmd" (
    "%MAVEN_HOME%\bin\mvn.cmd" %*
    exit /b %ERRORLEVEL%
)

echo Downloading Maven %MAVEN_VERSION%...
powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $WebClient = New-Object System.Net.WebClient; $WebClient.DownloadFile('%MAVEN_URL%', '%TEMP%\maven.zip')"
if not exist "%MAVEN_HOME%" mkdir "%MAVEN_HOME%"
powershell -Command "Expand-Archive -Path '%TEMP%\maven.zip' -DestinationPath '%TEMP%\maven-extract' -Force; Move-Item -Path '%TEMP%\maven-extract\apache-maven-%MAVEN_VERSION%\*' -Destination '%MAVEN_HOME%' -Force"

"%MAVEN_HOME%\bin\mvn.cmd" %*
