# CodeReview Pro - Professional Code Review Assistant

A modern, full-stack code review platform built for development teams. Features include code submission, peer review, inline comments, approval workflows, and comprehensive analytics.

## 🚀 Features

- **User Authentication**: Secure JWT-based authentication with role management
- **Code Submission**: Submit code with syntax highlighting and metadata
- **Peer Review System**: Line-by-line comments and feedback
- **Approval Workflow**: Review, approve, reject, or request changes
- **Dashboard**: Analytics and activity tracking
- **Responsive Design**: Modern UI that works on all devices
- **Real-time Updates**: Live notifications and status updates
- **Role-based Access**: Different permissions for developers, reviewers, and admins

## 🏗️ Architecture

### Backend (Node.js/Express)
- RESTful API with comprehensive endpoints
- SQLite database with proper relationships
- JWT authentication and authorization
- Input validation and error handling
- Rate limiting and security middleware

### Frontend (React)
- Modern React with hooks and functional components
- Tailwind CSS for styling
- React Query for server state management
- Zustand for client state management
- React Router for navigation
- React Hook Form for form handling

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

## 🛠️ Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd code-review-assistant
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The backend will start on http://localhost:5000

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

The frontend will start on http://localhost:3000

## 🔐 Demo Credentials

### Admin Account
- **Username**: admin
- **Password**: password123

### Developer Account  
- **Username**: developer1
- **Password**: password123

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - User logout

### Code Submission Endpoints
- `POST /api/code/submit` - Submit code for review
- `GET /api/code/submissions` - Get all submissions (with filters)
- `GET /api/code/submissions/:id` - Get specific submission
- `PATCH /api/code/submissions/:id/status` - Update submission status
- `DELETE /api/code/submissions/:id` - Delete submission

### Review Endpoints
- `POST /api/reviews` - Create a review
- `GET /api/reviews/submission/:id` - Get reviews for submission
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review
- `POST /api/reviews/:id/comments` - Add comment to review

### User Management
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user profile
- `PATCH /api/users/:id/role` - Update user role (admin only)
- `GET /api/users/dashboard/stats` - Get dashboard statistics

## 🎨 UI Components

### Key Features
- **Professional Dashboard**: Overview of submissions, reviews, and statistics
- **Code Editor**: Syntax highlighting with Monaco Editor
- **Review Interface**: Line-by-line commenting system  
- **Status Management**: Visual status badges and workflows
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern Icons**: Lucide React icon library

### Color Scheme
- **Primary**: Blue (#0ea5e9)
- **Success**: Green (#22c55e)  
- **Warning**: Amber (#f59e0b)
- **Error**: Red (#ef4444)
- **Gray Scale**: Tailwind's neutral palette

## 🚀 Deployment

### Environment Variables
Make sure to set these in production:

```env
NODE_ENV=production
JWT_SECRET=your-production-jwt-secret
PORT=5000
```

### Build for Production
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

## 🔧 Development

### Project Structure
```
code-review-assistant/
├── backend/
│   ├── config/          # Database configuration
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── models/          # Data models
│   └── server.js        # Entry point
├── frontend/
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── store/       # State management
│   │   ├── hooks/       # Custom hooks
│   │   └── utils/       # Utility functions
│   └── package.json
└── README.md
```

### Key Technologies
- **Backend**: Node.js, Express, SQLite, JWT, bcrypt
- **Frontend**: React 18, Tailwind CSS, React Query, Zustand
- **Validation**: express-validator, react-hook-form
- **Security**: Helmet, CORS, Rate limiting
- **Icons**: Lucide React
- **Date handling**: date-fns

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section below
2. Search existing GitHub issues
3. Create a new issue with detailed description

### Common Issues

**Database issues**: Delete `database.sqlite` and restart the backend to recreate tables.

**Port conflicts**: Change the PORT in `.env` if 5000 is already in use.

**Module not found**: Run `npm install` in both frontend and backend directories.

## 🎯 Future Enhancements

- [ ] File upload support for code submissions
- [ ] Integration with Git repositories
- [ ] Advanced code analysis and metrics
- [ ] Email notifications
- [ ] Team management features
- [ ] Advanced search and filtering
- [ ] Automated testing integration
- [ ] Mobile app development

---

**CodeReview Pro** - Making code reviews professional, efficient, and collaborative! 🎉