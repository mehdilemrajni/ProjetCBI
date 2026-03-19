import { useState } from 'react';
import './App.css';

import HomePage        from './pages/HomePage';
import LoginPage       from './pages/LoginPage';
import EmployeeDashPage from './pages/EmployeeDashPage';
import AdminDashPage   from './pages/AdminDashPage';

// ── Routeur principal de l'application CBI ───────────────────────────────────
// Pages : 'home' | 'login' | 'employee' | 'admin'
function App() {
  const [page,        setPage]        = useState('home');
  const [loginDest,   setLoginDest]   = useState('conges'); // 'conges' | 'frais'
  const [currentUser, setCurrentUser] = useState(null);

  const handleNavigate = (target, dest = 'conges') => {
    setLoginDest(dest);
    setPage(target);
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    setPage(user.role === 'admin' ? 'admin' : 'employee');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setPage('home');
  };

  return (
    <>
      {page === 'home' && (
        <HomePage onNavigate={handleNavigate} />
      )}

      {page === 'login' && (
        <LoginPage
          dest={loginDest}
          onLogin={handleLogin}
          onBack={() => setPage('home')}
        />
      )}

      {page === 'employee' && currentUser && (
        <EmployeeDashPage
          user={currentUser}
          dest={loginDest}
          onLogout={handleLogout}
        />
      )}

      {page === 'admin' && currentUser && (
        <AdminDashPage
          user={currentUser}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}

export default App;
