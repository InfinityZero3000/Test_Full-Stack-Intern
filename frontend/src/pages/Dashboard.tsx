import React from 'react';
import { useAuth } from '../hooks/useAuth';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.full_name}</h1>
        <p className="mt-2 text-gray-600">Manage your credits, features, and billing history from here.</p>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Current Balance</h2>
        <div className="text-5xl font-bold text-indigo-600">{user?.current_credits || 0} <span className="text-2xl text-gray-500 font-medium">credits</span></div>
      </div>
      
      {/* We will add transaction history and tools access later */}
    </div>
  );
};

export default Dashboard;
