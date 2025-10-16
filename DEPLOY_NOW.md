# 🚀 Deploy CodeReview Pro to Vercel + Railway

Follow these steps to deploy your application to production!

## 📋 Prerequisites

- GitHub account
- Railway account (https://railway.app)
- Vercel account (https://vercel.com)

## 🚂 Step 1: Deploy Backend to Railway

### 1.1 Create GitHub Repository (if not done)
```bash
cd C:\Users\nitin\code-review-assistant
git init
git add .
git commit -m "Initial commit - CodeReview Pro"
git branch -M main
git remote add origin https://github.com/khatarnaak-khiladi/codereview-pro.git
git push -u origin main
```

### 1.2 Deploy to Railway

1. **Go to [Railway.app](https://railway.app)**
2. **Click "Start a New Project"**
3. **Select "Deploy from GitHub repo"**
4. **Choose your repository**
5. **Railway will auto-detect Node.js and start deployment**

### 1.3 Configure Environment Variables

In Railway dashboard:
1. Go to your project → **Variables** tab
2. Add these variables:

```env
NODE_ENV=production
JWT_SECRET=super-secure-jwt-secret-change-this-in-production
FRONTEND_URL=https://your-app-name.vercel.app
PORT=5000
```

### 1.4 Configure Service Settings

1. Go to **Settings** tab
2. Set **Root Directory** to: `backend`
3. Set **Build Command** to: `npm install`
4. Set **Start Command** to: `npm start`
5. Click **Deploy**

### 1.5 Get Your Backend URL
After deployment, Railway will provide a URL like:
`https://your-backend-name.railway.app`

**Save this URL - you'll need it for frontend deployment!**

## 🌐 Step 2: Deploy Frontend to Vercel

### 2.1 Deploy to Vercel

1. **Go to [Vercel.com](https://vercel.com)**
2. **Click "New Project"**
3. **Import your GitHub repository**
4. **Configure project settings:**
   - **Framework Preset**: Create React App
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`

### 2.2 Set Environment Variables

In Vercel dashboard:
1. Go to **Settings** → **Environment Variables**
2. Add this variable:

```env
REACT_APP_API_URL=https://your-backend-name.railway.app
```

Replace `your-backend-name.railway.app` with your actual Railway backend URL.

### 2.3 Deploy

1. Click **Deploy**
2. Vercel will build and deploy your frontend
3. You'll get a URL like: `https://your-app-name.vercel.app`

## ✅ Step 3: Update Backend CORS

1. **Go back to Railway dashboard**
2. **Update the FRONTEND_URL environment variable:**

```env
FRONTEND_URL=https://your-actual-vercel-app-name.vercel.app
```

3. **Redeploy the backend service**

## 🎉 Step 4: Test Your Deployment

Visit your Vercel URL and test:

1. **Registration/Login** ✅
2. **Dashboard** ✅  
3. **Code Submission** ✅
4. **Review System** ✅

## 🔗 Your Live URLs

After deployment, you'll have:

- **Frontend**: `https://your-app.vercel.app`
- **Backend API**: `https://your-backend.railway.app`
- **API Health**: `https://your-backend.railway.app/api/health`

## 🔐 Demo Accounts (Still Work!)

- **Admin**: admin / password123
- **Developer**: developer1 / password123

## 🛠️ Troubleshooting

### CORS Errors
- Verify `REACT_APP_API_URL` in Vercel matches Railway URL
- Verify `FRONTEND_URL` in Railway matches Vercel URL
- Both should be HTTPS

### Build Failures
- Check build logs in respective dashboards
- Verify all environment variables are set
- Ensure Node.js version compatibility

### Database Issues
- Railway automatically persists SQLite file
- Database recreates with demo data on first run

## 🎯 Custom Domains (Optional)

### Vercel Custom Domain
1. Go to Vercel project → **Settings** → **Domains**
2. Add your domain: `codereview.yourcompany.com`
3. Configure DNS records as shown

### Railway Custom Domain  
1. Go to Railway project → **Settings** → **Domains**
2. Add your domain: `api.yourcompany.com`
3. Configure DNS records as shown

## 📱 Mobile Responsive

Your app is fully responsive and works on:
- ✅ Desktop
- ✅ Tablet  
- ✅ Mobile

## 🚀 Performance

Both platforms provide:
- ✅ Global CDN
- ✅ Automatic scaling
- ✅ SSL certificates
- ✅ 99.9% uptime

## 🎊 Congratulations!

Your professional code review platform is now live and ready to impress! 

**Share your live URLs with potential employers and showcase your full-stack development skills!**

---

**Need help?** Check logs in Railway and Vercel dashboards for any issues.