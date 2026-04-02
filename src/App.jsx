import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import DashboardContainer from './containers/DashboardContainer';
import LoginForm from './components/ui/LoginForm';
import { isLoggedIn, getMe } from './api/api';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [role, setRole] = useState(null);

  useEffect(() => {
    if (loggedIn) {
      getMe().then(user => { if (user) setRole(user.role) })
    }
  }, [loggedIn])

  const handleSuccess = () => {
  setLoggedIn(true)
  window.location.href = '/dashboard'
}

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={
        loggedIn
          ? <Navigate to="/dashboard" />
          : <LoginForm onSuccess={handleSuccess} />
      } />
      <Route path="/dashboard" element={
        loggedIn
          ? <DashboardContainer />
          : <Navigate to="/login" />
      } />
    </Routes>
  );
}