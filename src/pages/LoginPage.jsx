import { useState } from 'react';
import { USERS } from '../utils/data';

// Page de connexion — Employé ou Administrateur
const LoginPage = ({ dest, onLogin, onBack }) => {
  const [role,  setRole]  = useState('employee');
  const [email, setEmail] = useState('');
  const [pwd,   setPwd]   = useState('');
  const [error, setError] = useState('');

  const destLabel = dest === 'conges' ? 'Accès — Gestion de Congés' : 'Accès — Notes de Frais';

  const handleLogin = () => {
    setError('');
    const user = USERS.find(u => u.email === email && u.password === pwd && u.role === role);
    if (!user) { setError('Email ou mot de passe incorrect.'); return; }
    onLogin(user);
  };
  

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-top">
          <div className="login-logo">CBI</div>
          <h2>Connexion</h2>
          <p>Accédez à votre espace personnel</p>
        </div>

        <div className="login-context">{destLabel}</div>

        {/* Toggle Employé / Admin */}
        <div className="toggle-row">
          <button
            className={`toggle-btn${role === 'employee' ? ' on' : ''}`}
            onClick={() => setRole('employee')}
          >
            Employé
          </button>
          <button
            className={`toggle-btn${role === 'admin' ? ' on' : ''}`}
            onClick={() => setRole('admin')}
          >
            Administrateur
          </button>
        </div>

        {error && <div className="err-box">{error}</div>}

        <div className="fg">
          <label className="fl">Adresse email</label>
          <input
            className="fi" type="email" placeholder="prenom@cbi.ma"
            value={email} onChange={e => setEmail(e.target.value)}
          />
        </div>
        <div className="fg">
          <label className="fl">Mot de passe</label>
          <input
            className="fi" type="password" placeholder="••••••••"
            value={pwd} onChange={e => setPwd(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
        </div>

        <button className="btn-block" onClick={handleLogin}>Se connecter</button>

        <div className="back-row">
          <button className="back-link" onClick={onBack}>← Retour à l'accueil</button>
        </div>

        <div className="demo-box">
          <p>Comptes de démonstration :</p>
          <span>Admin : admin@cbi.ma / admin123</span>
          <span>Employé : ahmed@cbi.ma / ahmed123</span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
