# 🚀 DEPLOYMENT GUIDE

## Deploying Multiplayer Racing Game to Production

This guide covers various deployment options for hosting your multiplayer racing game online.

---

## Option 1: Heroku (Free Tier - Recommended for Beginners)

### Requirements
- Heroku account (free at heroku.com)
- Heroku CLI installed
- Git installed

### Steps

1. **Create Heroku Account**
   - Go to https://www.heroku.com/
   - Sign up for a free account

2. **Install Heroku CLI**
   - Download from https://devcenter.heroku.com/articles/heroku-cli
   - Verify installation: `heroku --version`

3. **Login to Heroku**
   ```bash
   heroku login
   ```

4. **Create Heroku App**
   ```bash
   cd multiplayer-racing-game
   heroku create your-game-name
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

6. **Open Your Game**
   ```bash
   heroku open
   ```

### Your game is now live at: `https://your-game-name.herokuapp.com`

---

## Option 2: Railway.app (Modern & Easy)

### Steps

1. **Go to Railway.app**
   - Visit https://railway.app

2. **Click "New Project"**
   - Select "Deploy from GitHub" or upload folder

3. **Configure**
   - Set environment variables if needed
   - Set start command to: `cd backend && npm start`

4. **Deploy**
   - Railway automatically deploys on push

### Your game is live at: Your Railway domain

---

## Option 3: DigitalOcean (Production-Grade)

### Requirements
- DigitalOcean account ($5/month)
- SSH client
- Domain name (optional but recommended)

### Steps

1. **Create Droplet**
   - $5/month Ubuntu 22.04 LTS
   - New York or closest region

2. **SSH into Server**
   ```bash
   ssh root@your_server_ip
   ```

3. **Install Node.js**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Clone Repository**
   ```bash
   git clone https://github.com/your-username/multiplayer-racing-game.git
   cd multiplayer-racing-game/backend
   npm install
   ```

5. **Install PM2 (Process Manager)**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "racing-game"
   pm2 startup
   pm2 save
   ```

6. **Install Nginx (Reverse Proxy)**
   ```bash
   sudo apt-get install nginx
   ```

7. **Configure Nginx**
   Create `/etc/nginx/sites-available/racing-game`:
   ```nginx
   server {
       listen 80;
       server_name your_domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

8. **Enable Site**
   ```bash
   sudo ln -s /etc/nginx/sites-available/racing-game /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d your_domain.com
   ```

### Your game is live at: `https://your_domain.com`

---

## Option 4: AWS (Scalable)

### Using Elastic Beanstalk

1. **Install EB CLI**
   ```bash
   pip install awsebcli
   ```

2. **Initialize**
   ```bash
   cd multiplayer-racing-game
   eb init -p "Node.js 18 running on 64bit Amazon Linux 2" --region us-east-1
   ```

3. **Create Environment**
   ```bash
   eb create racing-game-env
   ```

4. **Deploy**
   ```bash
   eb deploy
   ```

5. **View**
   ```bash
   eb open
   ```

---

## Option 5: Docker Containerization

### Create Dockerfile

Create `Dockerfile` in root directory:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm install

COPY backend/ ./

EXPOSE 3000

CMD ["node", "server.js"]
```

### Build and Run

```bash
docker build -t racing-game .
docker run -p 3000:3000 racing-game
```

### Deploy to Docker Hub

```bash
docker tag racing-game your-username/racing-game
docker push your-username/racing-game
```

---

## Option 6: GitHub Pages + Backend

For a hybrid approach:

1. **Frontend**: Deploy static assets to GitHub Pages
2. **Backend**: Deploy Node.js server to Heroku/Railway/AWS

### Frontend Setup
```bash
npm run build
```

### Backend Configuration
```javascript
// In server.js
app.use(express.static(path.join(__dirname, '../frontend')));
```

---

## Performance Optimization for Production

### 1. Enable Compression
```javascript
const compression = require('compression');
app.use(compression());
```

### 2. Setup Clustering
```javascript
const cluster = require('cluster');
const os = require('os');

if (cluster.isMaster) {
    for (let i = 0; i < os.cpus().length; i++) {
        cluster.fork();
    }
}
```

### 3. Database Scaling
Consider upgrading from in-memory storage to:
- PostgreSQL
- MongoDB
- Firebase Realtime Database
- Supabase

### 4. Caching
Implement Redis for session management:
```bash
npm install redis
```

### 5. Load Balancing
Use a load balancer to distribute traffic:
- Nginx
- HAProxy
- AWS Load Balancer

---

## Domain Setup

### With Custom Domain

1. **Register Domain**
   - GoDaddy, Namecheap, Google Domains, etc.

2. **Point to Your Server**
   - Update DNS records to your server's IP
   - For Heroku: Create CNAME record pointing to Heroku app

3. **Enable HTTPS**
   - Use Let's Encrypt (free)
   - Auto-renews every 90 days

---

## Monitoring & Maintenance

### Setup Monitoring
```bash
npm install pm2 pm2-logrotate
pm2 install pm2-logrotate
```

### View Logs
```bash
pm2 logs racing-game
```

### Automatic Restarts
```bash
pm2 startup
pm2 save
```

### Health Checks
Add `/health` endpoint:
```javascript
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});
```

---

## Troubleshooting Deployment

### Cannot connect to game?
- Check firewall settings
- Verify port is exposed
- Check server logs

### High memory usage?
- Limit player connections
- Implement garbage collection
- Use clustering

### Slow performance?
- Enable compression
- Add caching layer
- Optimize physics calculations
- Use CDN for static assets

### Socket.io connection issues?
- Ensure WebSocket support
- Check CORS settings
- Verify origin configuration

---

## Cost Comparison

| Service | Cost/Month | Best For |
|---------|-----------|----------|
| Heroku | $7+ | Beginners, Small games |
| Railway | $5+ | Developers, Scalable |
| DigitalOcean | $5+ | Production, Full control |
| AWS | Pay-per-use | Large scale, Complex apps |
| GitHub Pages (Frontend only) | Free | Static hosting |

---

## Recommended Stack for Production

1. **Frontend**: GitHub Pages + CloudFlare (CDN)
2. **Backend**: DigitalOcean ($5/month) or Railway
3. **Database**: PostgreSQL (included with most)
4. **Domain**: Namecheap (~$10/year)
5. **SSL**: Let's Encrypt (free)
6. **Monitoring**: PM2 (free tier)

**Total: ~$15-20/month for full production setup**

---

## Need Help?

- Check server logs
- Review deployment service docs
- Test locally first
- Start with Heroku/Railway for simplicity

---

Happy Deploying! 🚀🎮
