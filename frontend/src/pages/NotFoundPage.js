import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-primary-100">
            <Search className="h-12 w-12 text-primary-600" />
          </div>
          <h1 className="mt-6 text-6xl font-extrabold text-gray-900">404</h1>
          <h2 className="mt-2 text-2xl font-bold text-gray-900">Page not found</h2>
          <p className="mt-2 text-sm text-gray-600">
            Sorry, we couldn't find the page you're looking for.
          </p>
          
          <div className="mt-8 space-y-3">
            <Link
              to="/dashboard"
              className="w-full btn btn-primary"
            >
              <Home className="h-5 w-5 mr-2" />
              Go to Dashboard
            </Link>
            <Link
              to="/submissions"
              className="w-full btn btn-secondary"
            >
              Browse Submissions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;