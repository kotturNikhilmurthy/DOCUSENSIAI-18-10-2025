# 🚀 DocuSenseAI Backend Deployment Guide

Complete step-by-step guide to deploy the backend to production.

## 📋 Pre-Deployment Checklist

- [ ] MongoDB Atlas cluster created
- [ ] Environment variables documented
- [ ] Code pushed to GitHub
- [ ] Dependencies verified
- [ ] .env.example updated
- [ ] CORS origins configured

## 🗄️ MongoDB Atlas Setup

### Step 1: Create Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up or log in
3. Click **"Build a Database"**
4. Select **FREE** tier (M0 Sandbox)
5. Choose cloud provider and region (closest to your deployment)
6. Name your cluster (e.g., "docusense-cluster")
7. Click **"Create"**

### Step 2: Create Database User

1. Go to **Database Access** (left sidebar)
2. Click **"Add New Database User"**
3. Authentication Method: **Password**
4. Username: `docusense_admin`
5. Generate secure password (save this!)
6. Database User Privileges: **Atlas Admin**
7. Click **"Add User"**

### Step 3: Configure Network Access

1. Go to **Network Access** (left sidebar)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - Or add specific IPs for better security
4. Click **"Confirm"**

### Step 4: Get Connection String

1. Go to **Database** → **Connect**
2. Select **"Connect your application"**
3. Driver: **Node.js**, Version: **4.1 or later**
4. Copy connection string:
   ```
   mongodb+srv://docusense_admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual password
6. Add database name: `/docusense` before the `?`
   ```
   mongodb+srv://docusense_admin:yourpassword@cluster0.xxxxx.mongodb.net/docusense?retryWrites=true&w=majority
   ```

## 🚢 Deploy to Render

### Step 1: Prepare Repository

1. Create GitHub repository for backend
2. Push all backend code:
   ```bash
   cd Backend
   git init
   git add .
   git commit -m "Initial backend setup"
   git branch -M main
   git remote add origin https://github.com/yourusername/docusense-backend.git
   git push -u origin main
   ```

### Step 2: Create Render Account

1. Go to [Render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access repositories

### Step 3: Create Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure:
   - **Name**: `docusense-backend`
   - **Environment**: `Node`
   - **Region**: Choose closest to your users
   - **Branch**: `main`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free (or paid for better performance)

### Step 4: Add Environment Variables

In Render dashboard, go to **Environment** and add:

```
NODE_ENV=production
PORT=5000
MONGO_URI=mongodb+srv://docusense_admin:yourpassword@cluster0.xxxxx.mongodb.net/docusense?retryWrites=true&w=majority
JWT_SECRET=generate_a_long_random_secret_key_here_min_32_chars
JWT_EXPIRE=7d
CORS_ORIGIN=https://your-frontend-domain.vercel.app
MAX_FILE_SIZE=20971520
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 5: Deploy

1. Click **"Create Web Service"**
2. Wait for deployment (5-10 minutes)
3. Your backend will be live at: `https://docusense-backend.onrender.com`

### Step 6: Verify Deployment

Test the health endpoint:
```bash
curl https://docusense-backend.onrender.com/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-01-17T..."
}
```

## 🚂 Alternative: Deploy to Railway

### Step 1: Create Railway Account

1. Go to [Railway.app](https://railway.app)
2. Sign up with GitHub

### Step 2: Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Choose your backend repository
4. Railway auto-detects Node.js

### Step 3: Add Environment Variables

1. Go to **Variables** tab
2. Click **"New Variable"**
3. Add all environment variables (same as Render)

### Step 4: Deploy

1. Railway automatically deploys
2. Get your deployment URL from dashboard
3. Update CORS_ORIGIN if needed

## 🔗 Frontend Integration

### Update Frontend API Configuration

Edit `docu-sense-aura-main/src/utils/api.ts`:

```typescript
import axios from 'axios';

// Update this with your deployed backend URL
const baseURL = 'https://docusense-backend.onrender.com/api';

const api = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Replace mock functions with real API calls
export const uploadDocument = async (file: File) => {
  const formData = new FormData();
  formData.append('document', file);
  
  const { data } = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return data;
};

export const getDocuments = async (filters = {}) => {
  const { data } = await api.get('/docs', { params: filters });
  return data.data;
};

export const getDocumentById = async (id: string) => {
  const { data } = await api.get(`/docs/${id}`);
  return data.data;
};

export const getAnalytics = async () => {
  const { data } = await api.get('/analytics');
  return data.data;
};

export const saveCorrections = async (docId: string, corrections: any) => {
  const { data } = await api.post(`/docs/${docId}/corrections`, { corrections });
  return data;
};

export const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password });
  if (data.success) {
    localStorage.setItem('token', data.data.token);
  }
  return data.data;
};
```

### Deploy Frontend to Vercel

1. Push frontend changes to GitHub
2. Go to [Vercel.com](https://vercel.com)
3. Import your frontend repository
4. Deploy
5. Get your Vercel URL

### Update CORS

Update backend environment variable on Render:
```
CORS_ORIGIN=https://your-frontend.vercel.app
```

Redeploy backend if needed.

## 🧪 Testing Production Deployment

### 1. Test Authentication

```bash
# Register
curl -X POST https://docusense-backend.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "testpass123"
  }'

# Login
curl -X POST https://docusense-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123"
  }'
```

### 2. Test File Upload

```bash
curl -X POST https://docusense-backend.onrender.com/api/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "document=@/path/to/test-invoice.pdf"
```

### 3. Test Analytics

```bash
curl https://docusense-backend.onrender.com/api/analytics/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🔒 Security Best Practices

### Production Environment Variables

- [ ] Use strong JWT_SECRET (min 32 characters)
- [ ] Set NODE_ENV=production
- [ ] Configure specific CORS_ORIGIN (not *)
- [ ] Use MongoDB Atlas IP whitelist
- [ ] Enable MongoDB encryption at rest
- [ ] Set up MongoDB backup

### Additional Security

1. **Rate Limiting**: Add express-rate-limit
   ```bash
   npm install express-rate-limit
   ```

2. **Helmet**: Add security headers
   ```bash
   npm install helmet
   ```

3. **MongoDB Security**:
   - Enable audit logs
   - Set up alerts for suspicious activity
   - Regular backups

## 📊 Monitoring

### Render Dashboard

- Monitor logs in real-time
- Check resource usage
- Set up alerts for errors
- View deployment history

### MongoDB Atlas Monitoring

- Database performance metrics
- Query optimization suggestions
- Storage usage
- Connection monitoring

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Timeout**
- Check MongoDB Atlas IP whitelist
- Verify connection string
- Check network connectivity

**2. CORS Errors**
- Verify CORS_ORIGIN matches frontend URL
- Check for trailing slashes
- Redeploy after changing env vars

**3. File Upload Failing**
- Check Render disk space
- Verify MAX_FILE_SIZE setting
- Check file type validation

**4. Slow OCR Processing**
- Upgrade Render instance
- Implement queue system (Bull/Redis)
- Optimize image preprocessing

### Logs

View logs on Render:
1. Go to your service dashboard
2. Click **"Logs"** tab
3. Filter by date/severity

## 🔄 Continuous Deployment

### Auto-Deploy on Git Push

Render automatically deploys when you push to main:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

### Manual Deploy

In Render dashboard:
1. Click **"Manual Deploy"**
2. Select branch
3. Click **"Deploy"**

## 📈 Scaling

### Upgrade Instance (Paid Plans)

Render offers:
- **Starter**: $7/month - 512MB RAM
- **Standard**: $25/month - 2GB RAM
- **Pro**: $85/month - 4GB RAM

### Load Balancing

For high traffic:
1. Deploy multiple instances
2. Use Render load balancer
3. Implement Redis caching
4. Use CDN for static files

## ✅ Post-Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend connected to backend
- [ ] MongoDB Atlas properly configured
- [ ] Environment variables set correctly
- [ ] CORS configured
- [ ] Authentication working
- [ ] File upload tested
- [ ] OCR processing functional
- [ ] Analytics displaying data
- [ ] Error handling working
- [ ] Logs monitored

## 📞 Support

- **Render Support**: https://render.com/docs
- **MongoDB Atlas**: https://docs.atlas.mongodb.com
- **Railway**: https://docs.railway.app

---

**Deployment Complete! 🎉**

Your DocuSenseAI backend is now live in production.
