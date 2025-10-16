import React from 'react';

const ProfilePage = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
      </div>
      <div className="card">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">User Profile</h3>
          <p className="text-gray-600">Manage your profile settings and preferences.</p>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;