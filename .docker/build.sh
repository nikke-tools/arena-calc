#!/bin/bash

# Set variables
IMAGE_NAME="nikke-ui"
TAG="latest"

echo "🚀 Building Docker image..."

# Build image
docker build -t ${IMAGE_NAME}:${TAG} -f .docker/Dockerfile .

if [ $? -eq 0 ]; then
    echo "✅ Image built successfully: ${IMAGE_NAME}:${TAG}"

    # Show image information
    echo "📊 Image information:"
    docker images ${IMAGE_NAME}:${TAG}

    echo ""
    echo "🎯 Run container command:"
    echo "docker run -d -p 8080:80 --name nikke-ui ${IMAGE_NAME}:${TAG}"
    echo ""
    echo "🐳 Or use docker-compose:"
    echo "cd .docker && docker-compose up -d"
    echo ""
    echo "🌐 Access URL: http://localhost:8080"
else
    echo "❌ Image build failed"
    exit 1
fi
