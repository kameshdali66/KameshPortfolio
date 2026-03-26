#!/bin/bash

# Deployment script for Oracle Cloud
# Run this after initial setup to update deployments

set -e

echo "🚀 Starting deployment..."

# Navigate to project directory
cd /home/ubuntu/KameshPortfolio

# Pull latest changes
echo "📥 Pulling latest changes..."
git pull origin main

# Update secrets if needed (uncomment and modify)
# kubectl create secret generic postgres-secret --from-literal=password='new_password' --dry-run=client -o yaml | kubectl apply -f -
# kubectl create secret generic app-secret --from-literal=secret-key='new_secret_key' --dry-run=client -o yaml | kubectl apply -f -

# Apply Kubernetes manifests
echo "⚙️ Applying Kubernetes manifests..."
kubectl apply -f k8s/

# Wait for rollout
echo "⏳ Waiting for rollout..."
kubectl rollout status deployment/backend
kubectl rollout status deployment/frontend

# Check status
echo "📊 Deployment status:"
kubectl get pods
kubectl get svc
kubectl get ingress

# Health check
echo "🏥 Health check:"
curl -f http://localhost/health || echo "Backend health check failed"
curl -f http://localhost/ || echo "Frontend health check failed"

echo "✅ Deployment complete!"
echo "🌐 Your site should be available at https://kameshdali.in"