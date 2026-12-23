import React from 'react';

export default function UserDashboard({ user, onLogout }) {
  return (
    <div className="container">
      <div className="card welcome-card">
        <h2>Welcome, {user.name}!</h2>
        <p>You are successfully logged in to your dashboard.</p>
        <div style={{ marginBottom: 22 }}>
          <span className="badge badge-user">Role: {user.role}</span>
        </div>
        <button className="btn btn-primary" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}
