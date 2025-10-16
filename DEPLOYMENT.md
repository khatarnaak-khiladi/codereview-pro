# 🚀 CodeReview Pro - Deployment Guide

This guide explains how to deploy CodeReview Pro to production environments.

## 🌐 Quick Deployment Options

### Option 1: Vercel + Railway (Recommended)

**Frontend (Vercel):**
1. Fork this repository
2. Connect to Vercel
3. Set environment variables:
   ```
   REACT_APP_API_URL=https://your-backend-url.railway.app
   ```
4. Deploy automatically

**Backend (Railway):**
1. Connect repository to Railway
2. Set environment variables:
   ```
   NODE_ENV=production
   JWT_SECRET=your-production-secret
   PORT=5000
   ```
3. Deploy automatically

### Option 2: Heroku

**Backend:**
```bash
# Create Heroku app
heroku create your-app-backend

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your-production-secret

# Deploy
git subtree push --prefix backend heroku main
```

**Frontend:**
```bash
# Create Heroku app for frontend
heroku create your-app-frontend

# Set buildpack
heroku buildpacks:set mars/create-react-app

# Set environment variables
heroku config:set REACT_APP_API_URL=https://your-app-backend.herokuapp.com

# Deploy
git subtree push --prefix frontend heroku main
```

### Option 3: Docker

**Create Dockerfiles:**

Backend Dockerfile:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

Frontend Dockerfile:
```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Docker Compose:**
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=your-secret
    volumes:
      - ./backend/database.sqlite:/app/database.sqlite

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
    environment:
      - REACT_APP_API_URL=http://localhost:5000
```

## 🔧 Production Configuration

### Environment Variables

**Backend (.env):**
```env
NODE_ENV=production
JWT_SECRET=your-super-secure-jwt-secret-here
PORT=5000
DATABASE_URL=./database.sqlite
CORS_ORIGIN=https://your-frontend-domain.com
```

**Frontend:**
```env
REACT_APP_API_URL=https://your-backend-domain.com
GENERATE_SOURCEMAP=false
```

### Security Considerations

1. **Change JWT Secret**: Use a strong, random secret
2. **HTTPS**: Enable SSL/TLS in production
3. **CORS**: Restrict to your domain only
4. **Rate Limiting**: Configure appropriate limits
5. **Database**: Use PostgreSQL/MySQL in production
6. **File Uploads**: Configure proper file validation

### Database Migration (Optional)

To use PostgreSQL instead of SQLite:

```bash
npm install pg
```

Update `config/database.js`:
```javascript
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});
```

## 🌍 Custom Domain Setup

### Cloudflare Setup (Recommended)
1. Add your domain to Cloudflare
2. Point DNS to your hosting provider
3. Enable SSL/TLS encryption
4. Set up page rules for caching

### Domain Configuration
- **Frontend**: `https://codereview.yourcompany.com`
- **API**: `https://api.codereview.yourcompany.com`

## 📊 Monitoring & Analytics

### Health Checks
The app includes health check endpoints:
- `GET /api/health` - Backend health
- `GET /` - Frontend health

### Logging
Configure structured logging:
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      # Backend tests
      - name: Test Backend
        run: |
          cd backend
          npm ci
          npm test
      
      # Frontend tests  
      - name: Test Frontend
        run: |
          cd frontend
          npm ci
          npm test -- --coverage --watchAll=false
      
      # Deploy to production
      - name: Deploy
        run: |
          # Your deployment commands here
```

## 🚨 Troubleshooting

### Common Issues

**CORS Errors:**
- Update CORS_ORIGIN in backend
- Check frontend API_URL

**Database Issues:**
- Ensure proper file permissions
- Check database connection string

**Build Failures:**
- Clear node_modules and reinstall
- Check Node.js version compatibility

**Performance Issues:**
- Enable gzip compression
- Configure CDN for static assets
- Optimize database queries

## 📈 Performance Optimization

### Backend
- Enable compression middleware
- Use connection pooling
- Add database indexing
- Implement caching (Redis)

### Frontend
- Code splitting with React.lazy
- Bundle analysis with webpack-bundle-analyzer
- Service worker for offline functionality
- Image optimization

## 🔒 Backup & Recovery

### Database Backups
```bash
# SQLite backup
cp database.sqlite backup-$(date +%Y%m%d).sqlite

# PostgreSQL backup
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```

### Recovery Process
1. Stop the application
2. Restore database from backup
3. Restart services
4. Verify functionality

## 📧 Support

For deployment issues:
1. Check logs first
2. Review environment variables
3. Test locally with production settings
4. Contact support with error details

---

**Happy Deploying!** 🎉

The CodeReview Pro team is here to help make your deployment successful.