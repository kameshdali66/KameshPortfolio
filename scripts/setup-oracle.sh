#!/bin/bash

# Oracle Cloud Always Free Setup Script
# Run this on your Oracle Ubuntu VM after creation

set -e

echo "🚀 Starting Oracle Cloud Always Free Setup..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Docker
echo "🐳 Installing Docker..."
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install microk8s
echo "☸️ Installing MicroK8s..."
sudo snap install microk8s --classic
sudo usermod -aG microk8s $USER

# Install PostgreSQL
echo "🐘 Installing PostgreSQL..."
sudo apt install postgresql postgresql-contrib -y

# Install nginx and certbot
echo "🌐 Installing nginx and certbot..."
sudo apt install nginx certbot python3-certbot-nginx -y

# Configure PostgreSQL
echo "⚙️ Configuring PostgreSQL..."
sudo -u postgres psql << EOF
CREATE DATABASE portfolio_db;
CREATE USER portfolio_user WITH PASSWORD 'your_secure_password_change_this';
GRANT ALL PRIVILEGES ON DATABASE portfolio_db TO portfolio_user;
ALTER USER portfolio_user CREATEDB;
EOF

# Configure MicroK8s
echo "⚙️ Configuring MicroK8s..."
microk8s enable dns ingress
microk8s config > ~/.kube/config
sudo chown -f -R $USER ~/.kube

# Install kubectl alias
echo "alias kubectl='microk8s kubectl'" >> ~/.bashrc
source ~/.bashrc

# Clone repository
echo "📥 Cloning repository..."
git clone https://github.com/kameshdali66/KameshPortfolio.git
cd KameshPortfolio

# Create secrets (CHANGE THESE VALUES!)
echo "🔐 Creating Kubernetes secrets..."
kubectl create secret generic postgres-secret \
  --from-literal=password='your_secure_password_change_this'

kubectl create secret generic app-secret \
  --from-literal=secret-key='your-secret-key-change-this'

# Deploy application
echo "🚀 Deploying application..."
kubectl apply -f k8s/

# Wait for deployments
echo "⏳ Waiting for deployments..."
kubectl wait --for=condition=available --timeout=300s deployment/postgres
kubectl wait --for=condition=available --timeout=300s deployment/backend
kubectl wait --for=condition=available --timeout=300s deployment/frontend

# Configure nginx reverse proxy
echo "🌐 Configuring nginx..."
sudo tee /etc/nginx/sites-available/portfolio << EOF
server {
    listen 80;
    server_name kameshdali.in www.kameshdali.in;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Get SSL certificate
echo "🔒 Getting SSL certificate..."
sudo certbot --nginx -d kameshdali.in -d www.kameshdali.in

# Setup firewall
echo "🔥 Configuring firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Create monitoring script
echo "📊 Creating monitoring script..."
cat > monitor.sh << 'EOF'
#!/bin/bash
echo "=== Portfolio Website Status ==="
echo "Date: $(date)"
echo ""
echo "=== Kubernetes Status ==="
microk8s kubectl get pods
echo ""
echo "=== Services ==="
microk8s kubectl get svc
echo ""
echo "=== Ingress ==="
microk8s kubectl get ingress
echo ""
echo "=== System Resources ==="
df -h /
free -h
echo ""
echo "=== PostgreSQL Status ==="
sudo -u postgres pg_isready
EOF

chmod +x monitor.sh

echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update secrets in k8s/ directory with secure values"
echo "2. Point your domain kameshdali.in to this VM's public IP"
echo "3. Run ./monitor.sh to check status"
echo "4. Access your site at https://kameshdali.in"
echo ""
echo "🔧 Useful commands:"
echo "- kubectl get pods (check pod status)"
echo "- kubectl logs <pod-name> (view logs)"
echo "- ./monitor.sh (system status)"
echo ""
echo "⚠️  IMPORTANT: Change default passwords in secrets!"