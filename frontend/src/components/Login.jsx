import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconLogin, IconAlertCircle } from '@tabler/icons-react';
import authService from '../services/authService';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page-center">
      <div className="container container-tight py-4">
        <div className="text-center mb-4">
          <a href="." className="navbar-brand navbar-brand-autodark">
            <h1 className="text-primary">PharmaSN</h1>
          </a>
        </div>
        <div className="card card-md">
          <div className="card-body">
            <h2 className="h2 text-center mb-4">Connexion à votre compte</h2>
            <p className="text-center text-muted mb-4">
              Plateforme Nationale de Gestion des Médicaments
            </p>

            {error && (
              <div className="alert alert-danger alert-dismissible" role="alert">
                <div className="d-flex">
                  <div>
                    <IconAlertCircle className="icon alert-icon" />
                  </div>
                  <div>{error}</div>
                </div>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="email@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="mb-2">
                <label className="form-label">Mot de passe</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Votre mot de passe"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <div className="form-footer">
                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" />
                  ) : (
                    <IconLogin className="icon me-2" size={20} />
                  )}
                  Se connecter
                </button>
              </div>
            </form>
          </div>
        </div>
        <div className="text-center text-muted mt-3">
          Pas encore de compte ?{' '}
          <a href="#" onClick={() => navigate('/register')} tabIndex="-1">
            Créer un compte
          </a>
        </div>
        <div className="text-center text-muted mt-3">
          <small>
            <strong>Compte de test :</strong><br />
            Email: test@pharma.sn | Mot de passe: password123
          </small>
        </div>
      </div>
    </div>
  );
}
