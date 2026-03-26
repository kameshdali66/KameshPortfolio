# Oracle Cloud Always Free Portfolio Deployment
# Complete setup with Kubernetes, Docker, PostgreSQL

## Overview
This setup uses Oracle Cloud Always Free tier to deploy your portfolio website with:
- Kubernetes cluster (microk8s)
- Docker containers
- PostgreSQL database
- GitHub Actions CI/CD

## Prerequisites
- Oracle Cloud account (Always Free tier)
- GitHub repository
- Domain: kameshdali.in

## Oracle Cloud Setup Steps

### 1. Create Ubuntu VM Instance
1. Go to Oracle Cloud Console
2. Create new Ubuntu 22.04 instance (AMD-based, Always Free)
3. Add SSH keys for access
4. Note the public IP address

### 2. Configure VM Security
1. Add Ingress Rules:
   - HTTP (80)
   - HTTPS (443)
   - SSH (22)
   - PostgreSQL (5432) - optional, for direct access

### 3. Install Required Software
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install microk8s (lightweight Kubernetes)
sudo snap install microk8s --classic
sudo usermod -aG microk8s $USER
sudo chown -f -R $USER ~/.kube

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install nginx (reverse proxy)
sudo apt install nginx -y

# Install certbot (SSL certificates)
sudo apt install certbot python3-certbot-nginx -y
```

### 4. Configure PostgreSQL
```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE portfolio_db;
CREATE USER portfolio_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE portfolio_db TO portfolio_user;
ALTER USER portfolio_user CREATEDB;

# Exit postgres
\q
```

### 5. Configure MicroK8s
```bash
# Enable required addons
microk8s enable dns ingress

# Get kubeconfig
microk8s config > ~/.kube/config

# Test cluster
microk8s kubectl get nodes
```

### 6. Deploy Application
```bash
# Clone repository
git clone https://github.com/kameshdali66/KameshPortfolio.git
cd KameshPortfolio

# Deploy to Kubernetes
microk8s kubectl apply -f k8s/
```

### 7. Configure Domain
1. Point kameshdali.in to your Oracle VM public IP
2. Configure nginx reverse proxy
3. Get SSL certificate with certbot

## File Structure
```
portfolio-website/
├── docker/
│   ├── backend.Dockerfile
│   └── frontend.Dockerfile
├── k8s/
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   ├── postgres-deployment.yaml
│   ├── ingress.yaml
│   └── secrets.yaml
├── .github/
│   └── workflows/
│       └── deploy.yml
└── scripts/
    ├── setup-oracle.sh
    └── deploy.sh
```

## Environment Variables
Create `.env` file with:
```
DATABASE_URL=postgresql://portfolio_user:password@localhost:5432/portfolio_db
SECRET_KEY=your-secret-key
DOMAIN=kameshdali.in
```

## Monitoring
- Check pod status: `microk8s kubectl get pods`
- View logs: `microk8s kubectl logs <pod-name>`
- Check services: `microk8s kubectl get svc`

## Backup Strategy
- Database backups: pg_dump daily
- Application backups: Git-based
- VM snapshots: Oracle Cloud console

## Cost
- **Total Cost: $0/month** (Always Free tier)
- **Resources Used:**
  - 1 VM (AMD, 2 CPUs, 4GB RAM)
  - 200GB Block Storage
  - Unlimited data transfer (within limits)