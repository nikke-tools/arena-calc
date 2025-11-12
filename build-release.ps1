#!/usr/bin/env powershell

# Check if git is available
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "Git is not available. Please install git first."
    exit 1
}

# Check if docker is available
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Error "Docker is not available. Please install docker first."
    exit 1
}

# Get current commit hash
$currentCommit = git rev-parse HEAD
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to get current commit hash."
    exit 1
}

# Get latest tag
$latestTag = git describe --tags --abbrev=0 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Error "No tags found in repository. Please create a tag first."
    exit 1
}

# Get commit hash for the latest tag
$tagCommit = git rev-list -n 1 $latestTag
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to get commit hash for tag: $latestTag"
    exit 1
}

# Check if tag points to current HEAD
if ($tagCommit -ne $currentCommit) {
    Write-Warning "Current HEAD ($currentCommit) does not match latest tag ($latestTag) commit ($tagCommit)"
    Write-Host "Please create a new tag for the current commit first!" -ForegroundColor Red
    exit 1
}

Write-Host "Building Docker image with version: $latestTag" -ForegroundColor Green

# Build Docker image
docker build -f .docker/Dockerfile -t "nikke-ui:$latestTag" .
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker build failed!"
    exit 1
}

# Export Docker image to current directory
$outputFile = "release/nikke-ui-$latestTag.tar"
Write-Host "Exporting Docker image to: $outputFile" -ForegroundColor Green

docker save -o $outputFile "nikke-ui:$latestTag"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Docker save failed!"
    exit 1
}

# Clean up local image (optional)
docker rmi "nikke-ui:$latestTag" >$null 2>&1

Write-Host "Release completed successfully: $outputFile" -ForegroundColor Green
