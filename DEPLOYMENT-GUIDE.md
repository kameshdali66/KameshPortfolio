# Complete Oracle Cloud Always Free Deployment Guide

## 🎯 Overview
Deploy your portfolio website to Oracle Cloud Always Free tier with:
- ✅ Kubernetes (microk8s)
- ✅ Docker containers
- ✅ PostgreSQL database
- ✅ GitHub Actions CI/CD
- ✅ SSL certificates
- ✅ **$0/month cost**

## 📋 Prerequisites
- Oracle Cloud account (Always Free tier)
- GitHub repository: `kameshdali66/KameshPortfolio`
- Domain: `kameshdali.in` (Hostinger)

---

## 🚀 Step 1: Oracle Cloud Setup

### 1.1 Create Ubuntu VM
1. Go to [Oracle Cloud Console](https://cloud.oracle.com)
2. **Create VM Instance:**
   - **Name:** `portfolio-vm`
   - **Image:** Ubuntu 22.04
   - **Shape:** VM.Standard.A1.Flex (Always Free)
   - **Memory:** 4GB RAM, 2 CPUs
   - **Storage:** 200GB (Always Free)
   - **Network:** Create new VCN

### 1.2 Configure Security
1. **Security Lists** → Add Ingress Rules:
   ```
   Source: 0.0.0.0/0
   Protocol: TCP
   Destination Port: 22 (SSH)
   ```
   ```
   Source: 0.0.0.0/0
   Protocol: TCP
   Destination Port: 80 (HTTP)
   ```
   ```
   Source: 0.0.0.0/0
   Protocol: TCP
   Destination Port: 443 (HTTPS)
   ```

### 1.3 Initial VM Setup
```bash
# SSH into your VM
ssh ubuntu@<your-vm-public-ip>

# Run setup script
curl -fsSL https://raw.githubusercontent.com/kameshdali66/KameshPortfolio/main/scripts/setup-oracle.sh | bash
```

---

## 🔧 Step 2: GitHub Secrets Setup

### 2.1 Generate SSH Key
```bash
# On your local machine
ssh-keygen -t rsa -b 4096 -C "oracle-deploy" -f ~/.ssh/oracle_deploy

# Copy public key to VM
ssh-copy-id -i ~/.ssh/oracle_deploy.pub ubuntu@<oracle-ip>
```

### 2.2 Add GitHub Secrets
Go to your GitHub repo → Settings → Secrets and variables → Actions:

| Secret Name | Value |
|-------------|-------|
| `ORACLE_HOST` | Your Oracle VM public IP |
| `ORACLE_SSH_PRIVATE_KEY` | Contents of `~/.ssh/oracle_deploy` |

---

## 🐳 Step 3: Update Secrets

### 3.1 Update Kubernetes Secrets
Edit `k8s/postgres-deployment.yaml` and `k8s/backend-deployment.yaml`:

```bash
# Generate secure passwords
openssl rand -base64 32

# Update secrets in YAML files
kubectl create secret generic postgres-secret --from-literal=password='your-new-password'
kubectl create secret generic app-secret --from-literal=secret-key='your-new-secret-key'
```

### 3.2 Update Environment Variables
```bash
# On Oracle VM
nano KameshPortfolio/backend/.env
nano KameshPortfolio/frontend/.env
```

---

## 🌐 Step 4: Domain Configuration

### 4.1 Point Domain to Oracle VM
In **Hostinger DNS Management**:
```
Type: A
Name: @
Value: <your-oracle-vm-public-ip>
TTL: 300
```
```
Type: A
Name: www
Value: <your-oracle-vm-public-ip>
TTL: 300
```

### 4.2 SSL Certificate
```bash
# On Oracle VM
sudo certbot --nginx -d kameshdali.in -d www.kameshdali.in
```

---

## 🚀 Step 5: Deploy

### 5.1 Manual Deploy
```bash
# On Oracle VM
cd KameshPortfolio
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

### 5.2 Automatic Deploy
Push to `main` branch - GitHub Actions will deploy automatically!

---

## 📊 Monitoring & Maintenance

### Check Status
```bash
# On Oracle VM
./monitor.sh

# Or manually
microk8s kubectl get pods
microk8s kubectl get svc
microk8s kubectl logs deployment/backend
```

### Update Application
```bash
# Push changes to GitHub main branch
git add .
git commit -m "Update portfolio"
git push origin main
```

### Backup Database
```bash
# Daily backup script
pg_dump -U portfolio_user -h localhost portfolio_db > backup_$(date +%Y%m%d).sql
```

---

## 🛠️ Troubleshooting

### Common Issues

**Pods not starting:**
```bash
microk8s kubectl describe pod <pod-name>
microk8s kubectl logs <pod-name>
```

**Database connection issues:**
```bash
# Check PostgreSQL
sudo -u postgres pg_isready

# Test connection
psql -h localhost -U portfolio_user -d portfolio_db
```

**SSL issues:**
```bash
sudo certbot renew
sudo systemctl reload nginx
```

---

## 📈 Scaling (Future)

### Increase Resources
- **VM:** Upgrade to paid tier for more CPU/RAM
- **Pods:** Increase replicas in deployment YAML
- **Database:** Add read replicas

### Add Features
- **Redis:** For caching
- **Monitoring:** Prometheus + Grafana
- **CDN:** Cloudflare for static assets

---

## 💰 Cost Summary

| Service | Cost | Notes |
|---------|------|-------|
| Oracle VM (Always Free) | $0 | 2 CPUs, 4GB RAM |
| PostgreSQL | $0 | Self-managed |
| SSL Certificate | $0 | Let's Encrypt |
| Domain | ~$10/year | Hostinger |
| **Total** | **$0/month** | Excluding domain |

---

## 🎉 Success Checklist

- [ ] Oracle VM created and accessible
- [ ] MicroK8s installed and running
- [ ] PostgreSQL configured
- [ ] Docker images built and pushed
- [ ] Kubernetes deployments running
- [ ] Domain pointing to VM
- [ ] SSL certificate installed
- [ ] GitHub Actions configured
- [ ] Site accessible at https://kameshdali.in

**Your portfolio is now live! 🚀**