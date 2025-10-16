# ⚡ Quick Start Guide - CodeReview Pro

Get your professional code review platform up and running in 3 easy steps!

## 🚀 One-Click Start

### Windows Users:
```bash
# Double-click this file to start everything:
start-app.bat
```

### Mac/Linux Users:
```bash
chmod +x start-app.sh
./start-app.sh
```

## 📋 Manual Setup (Alternative)

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend  
npm install
```

### 2. Start Backend (Terminal 1)
```bash
cd backend
npm start
# or for development with auto-restart:
npm run dev
```

### 3. Start Frontend (Terminal 2)
```bash
cd frontend
npm start
```

## 🌐 Access Your Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health**: http://localhost:5000/api/health

## 🔐 Demo Accounts

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | password123 |
| Developer | developer1 | password123 |

## ✨ What You Can Do

### As a Developer:
✅ Submit code for review  
✅ View submission status  
✅ Respond to review comments  
✅ Track your statistics  

### As a Reviewer:
✅ Review submitted code  
✅ Add line-by-line comments  
✅ Approve/reject submissions  
✅ Provide detailed feedback  

### As an Admin:
✅ Manage all users  
✅ View platform analytics  
✅ Moderate all content  
✅ Configure system settings  

## 🎯 Next Steps

1. **Create Your Account**: Register a new account or use demo credentials
2. **Submit Code**: Create your first code submission for review
3. **Review Code**: Check the pending reviews section
4. **Explore Dashboard**: View your activity and statistics
5. **Customize Profile**: Update your profile information

## 🆘 Need Help?

- **Documentation**: Check README.md for detailed setup
- **Deployment**: See DEPLOYMENT.md for production setup
- **Issues**: Create a GitHub issue if you encounter problems

## 🔧 Troubleshooting

**Port Already in Use?**
```bash
# Check what's using port 5000
netstat -ano | findstr :5000

# Kill process (Windows)
taskkill /PID <PID> /F

# Kill process (Mac/Linux)
kill -9 <PID>
```

**Dependencies Issues?**
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Database Issues?**
```bash
# Reset database (will lose data)
cd backend
rm database.sqlite
npm start  # Will recreate with demo data
```

## 🎉 You're All Set!

CodeReview Pro is ready to streamline your development workflow!

Happy coding! 👨‍💻👩‍💻