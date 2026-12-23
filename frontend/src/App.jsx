import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import api from './api';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';

function getStoredSession() {
  const token = sessionStorage.getItem('token');
  const role = sessionStorage.getItem('role');
  const rawUser = sessionStorage.getItem('user');
  if (!token || !role || !rawUser) return null;
  try {
    return { token, role, user: JSON.parse(rawUser) };
  } catch {
    return null;
  }
}

export default function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState(getStoredSession);
  const [checking, setChecking] = useState(Boolean(sessionStorage.getItem('token')));

  // Verify token on initial load so invalid/tampered tokens clear sessionStorage
  useEffect(() => {
    const token = sessionStorage.getItem('token');
    if (!token) {
      setChecking(false);
      return;
    }

    api
      .get('/auth/me')
      .then((res) => {
        const user = res.data.user;
        sessionStorage.setItem('role', user.role);
        sessionStorage.setItem('user', JSON.stringify(user));
        setSession({ token, role: user.role, user });
      })
      .catch(() => {
        sessionStorage.clear();
        setSession(null);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLoginSuccess = (token, user) => {
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('role', user.role);
    sessionStorage.setItem('user', JSON.stringify(user));
    setSession({ token, role: user.role, user });
    navigate(user.role === 'Admin' ? '/admin' : '/dashboard', { replace: true });
  };

  const handleLogout = () => {
    sessionStorage.clear();
    setSession(null);
    navigate('/login', { replace: true });
  };

  const handleUpdateCurrentUser = (updatedUser) => {
    sessionStorage.setItem('role', updatedUser.role);
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
    setSession((prev) =>
      prev ? { ...prev, role: updatedUser.role, user: updatedUser } : null
    );
  };

  const homePath = session
    ? session.role === 'Admin'
      ? '/admin'
      : '/dashboard'
    : '/login';

  if (checking) {
    return <p style={{ textAlign: 'center', marginTop: 80 }}>Loading...</p>;
  }

  return (
    <>
      {/* Header Management */}
      <header className="header">
        <Link to={homePath} className="brand">
          Clari<span>go.</span>
        </Link>

        <div className="header-right">
          {session ? (
            <>
              <div className="user-info">
                <span>{session.user.name}</span>
                <span
                  className={`badge ${
                    session.role === 'Admin' ? 'badge-admin' : 'badge-user'
                  }`}
                >
                  {session.role}
                </span>
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm">
                Signup
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Protected Routes & Role Guards */}
      <Routes>
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to={homePath} replace />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        <Route
          path="/signup"
          element={session ? <Navigate to={homePath} replace /> : <Signup />}
        />

        <Route
          path="/admin"
          element={
            !session ? (
              <Navigate to="/login" replace />
            ) : session.role !== 'Admin' ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <AdminDashboard
                currentUser={session.user}
                onLogout={handleLogout}
                onUpdateCurrentUser={handleUpdateCurrentUser}
              />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            !session ? (
              <Navigate to="/login" replace />
            ) : session.role === 'Admin' ? (
              <Navigate to="/admin" replace />
            ) : (
              <UserDashboard user={session.user} onLogout={handleLogout} />
            )
          }
        />

        <Route path="*" element={<Navigate to={homePath} replace />} />
      </Routes>
    </>
  );
}
