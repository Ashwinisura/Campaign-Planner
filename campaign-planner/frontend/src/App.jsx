import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useAuth } from './lib/useAuth.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CampaignWizard from './pages/CampaignWizard.jsx';
import CampaignView from './pages/CampaignView.jsx';

export default function App() {
  const { user, signOut } = useAuth();

  return (
    <div className="app-shell">
      <nav className="navbar">
        <Link to="/" className="brand">🚀 Campaign Planner</Link>
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/new">New Campaign</Link>
              <button className="link-btn" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
        </div>
      </nav>

      <main className="content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/new"
            element={
              <ProtectedRoute>
                <CampaignWizard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/campaigns/:id"
            element={
              <ProtectedRoute>
                <CampaignView />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
