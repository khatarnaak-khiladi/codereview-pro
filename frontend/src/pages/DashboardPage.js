import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Plus, 
  Eye,
  Star,
  TrendingUp,
  Users,
  Code
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import useAuthStore from '../store/authStore';

const DashboardPage = () => {
  const { user } = useAuthStore();

  // Fetch dashboard stats
  const { data: dashboardStats, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    async () => {
      const response = await axios.get('/api/users/dashboard/stats');
      return response.data;
    },
    {
      refetchInterval: 30000, // Refresh every 30 seconds
    }
  );

  // Fetch recent submissions
  const { data: recentSubmissions, isLoading: submissionsLoading } = useQuery(
    'recent-submissions',
    async () => {
      const response = await axios.get('/api/code/submissions?limit=5');
      return response.data.submissions;
    }
  );

  const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
    <div className="card card-hover">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <div className="flex items-baseline">
            <p className="text-2xl font-semibold text-gray-900">{value}</p>
            {trend && (
              <span className={`ml-2 text-sm font-medium ${trend > 0 ? 'text-success-600' : 'text-error-600'}`}>
                {trend > 0 ? '+' : ''}{trend}%
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  const QuickActionCard = ({ title, description, icon: Icon, color, to }) => (
    <Link to={to} className="card card-hover group">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-lg ${color} group-hover:scale-105 transition-transform`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-medium text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
    </Link>
  );

  if (statsLoading || submissionsLoading) {
    return (
      <div className="animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-xl shadow-card h-24"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-card h-64"></div>
          <div className="bg-white p-6 rounded-xl shadow-card h-64"></div>
        </div>
      </div>
    );
  }

  const stats = dashboardStats || { mySubmissions: {}, myReviews: {}, pendingReviews: [] };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">
              Welcome back, {user?.full_name?.split(' ')[0] || user?.username}! 👋
            </h1>
            <p className="mt-2 text-primary-100">
              Ready to review some code or submit your latest work?
            </p>
          </div>
          <div className="hidden md:block">
            <Code className="h-16 w-16 text-primary-200" />
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="My Submissions"
          value={stats.mySubmissions.total || 0}
          icon={FileText}
          color="bg-primary-500"
          subtitle={`${stats.mySubmissions.approved || 0} approved`}
        />
        <StatCard
          title="My Reviews"
          value={stats.myReviews.total || 0}
          icon={Star}
          color="bg-success-500"
          subtitle={`${stats.myReviews.completed || 0} completed`}
        />
        <StatCard
          title="Pending Reviews"
          value={stats.pendingReviews?.length || 0}
          icon={Clock}
          color="bg-warning-500"
          subtitle="Waiting for your review"
        />
        <StatCard
          title="In Progress"
          value={stats.mySubmissions.in_review || 0}
          icon={AlertCircle}
          color="bg-purple-500"
          subtitle="Being reviewed"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            title="Submit Code"
            description="Submit new code for review"
            icon={Plus}
            color="bg-primary-500"
            to="/submissions/new"
          />
          <QuickActionCard
            title="View All Submissions"
            description="Browse all code submissions"
            icon={FileText}
            color="bg-success-500"
            to="/submissions"
          />
          <QuickActionCard
            title="My Profile"
            description="Update your profile settings"
            icon={Users}
            color="bg-purple-500"
            to="/profile"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Submissions */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Submissions</h2>
            <Link 
              to="/submissions" 
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              View all
            </Link>
          </div>
          
          {recentSubmissions && recentSubmissions.length > 0 ? (
            <div className="space-y-4">
              {recentSubmissions.slice(0, 5).map((submission) => (
                <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1 min-w-0">
                    <Link 
                      to={`/submissions/${submission.id}`}
                      className="font-medium text-gray-900 hover:text-primary-600 truncate block"
                    >
                      {submission.title}
                    </Link>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">by {submission.author_name}</span>
                      <span className={`status-badge status-${submission.status}`}>
                        {submission.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {submission.language && (
                      <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                        {submission.language}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(submission.created_at), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No submissions yet</p>
              <Link to="/submissions/new" className="btn btn-primary mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Create First Submission
              </Link>
            </div>
          )}
        </div>

        {/* Pending Reviews */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Pending Reviews</h2>
            <div className="text-sm text-gray-500">
              {stats.pendingReviews?.length || 0} items
            </div>
          </div>
          
          {stats.pendingReviews && stats.pendingReviews.length > 0 ? (
            <div className="space-y-4">
              {stats.pendingReviews.map((submission) => (
                <div key={submission.id} className="flex items-center justify-between p-3 bg-warning-50 rounded-lg border border-warning-200">
                  <div className="flex-1 min-w-0">
                    <Link 
                      to={`/submissions/${submission.id}`}
                      className="font-medium text-gray-900 hover:text-primary-600 truncate block"
                    >
                      {submission.title}
                    </Link>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">by {submission.author_name}</span>
                      {submission.language && (
                        <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                          {submission.language}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link 
                      to={`/submissions/${submission.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">All caught up! No pending reviews.</p>
            </div>
          )}
        </div>
      </div>

      {/* Activity Summary */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Your Activity Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-primary-50 rounded-lg">
            <p className="text-2xl font-bold text-primary-600">{stats.mySubmissions.approved || 0}</p>
            <p className="text-sm text-gray-600">Approved</p>
          </div>
          <div className="text-center p-4 bg-warning-50 rounded-lg">
            <p className="text-2xl font-bold text-warning-600">{stats.mySubmissions.pending || 0}</p>
            <p className="text-sm text-gray-600">Pending</p>
          </div>
          <div className="text-center p-4 bg-success-50 rounded-lg">
            <p className="text-2xl font-bold text-success-600">{stats.myReviews.completed || 0}</p>
            <p className="text-sm text-gray-600">Reviews Done</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <p className="text-2xl font-bold text-purple-600">{stats.myReviews.in_progress || 0}</p>
            <p className="text-sm text-gray-600">In Progress</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;