import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconLogin, IconAlertCircle, IconPill, IconMapPin, IconBuildingStore } from '@tabler/icons-react';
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
      <div className="container py-4">
        <div className="row align-items-center g-4">
          {/* Section gauche - Hero */}
          <div className="col-lg-6 d-none d-lg-block">
            <div className="text-center">
              <div className="mb-4">
                <span className="avatar avatar-xl avatar-rounded bg-primary text-white" style={{ width: '120px', height: '120px', fontSize: '48px' }}>
                  <IconPill size={60} />
                </span>
              </div>
              <h1 className="display-5 fw-bold text-primary mb-3">PharmaSN</h1>
              <h2 className="h3 text-muted mb-4">Plateforme Nationale de Gestion des Médicaments</h2>
              <div className="row g-3 mt-4">
                <div className="col-md-4">
                  <div className="card card-sm">
                    <div className="card-body text-center">
                      <div className="text-primary mb-2">
                        <IconBuildingStore size={32} />
                      </div>
                      <div className="h3 m-0">500+</div>
                      <div className="text-muted">Pharmacies</div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card card-sm">
                    <div className="card-body text-center">
                      <div className="text-success mb-2">
                        <IconPill size={32} />
                      </div>
                      <div className="h3 m-0">5000+</div>
                      <div className="text-muted">Médicaments</div>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card card-sm">
                    <div className="card-body text-center">
                      <div className="text-info mb-2">
                        <IconMapPin size={32} />
                      </div>
                      <div className="h3 m-0">24/7</div>
                      <div className="text-muted">Disponible</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section droite - Formulaire */}
          <div className="col-lg-6">
            <div className="card card-md">
              <div className="card-body">
                <h2 className="h2 text-center mb-4">Connexion</h2>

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
                    <label className="form-label">Adresse email</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="votre@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">
                      Mot de passe
                      <span className="form-label-description">
                        <a href="#">Mot de passe oublié ?</a>
                      </span>
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-check">
                      <input type="checkbox" className="form-check-input" />
                      <span className="form-check-label">Se souvenir de moi</span>
                    </label>
                  </div>
                  <div className="form-footer">
                    <button
                      type="submit"
                      className="btn btn-primary w-100"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Connexion...
                        </>
                      ) : (
                        <>
                          <IconLogin className="icon me-2" size={20} />
                          Se connecter
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
              <div className="hr-text">OU</div>
              <div className="card-body">
                <div className="text-center text-muted">
                  Pas encore de compte ?{' '}
                  <a href="#" onClick={(e) => { e.preventDefault(); navigate('/register'); }}>
                    Créer un compte gratuitement
                  </a>
                </div>
              </div>
            </div>

            {/* Compte de test */}
            <div className="text-center mt-3">
              <div className="alert alert-info">
                <div className="d-flex">
                  <div>
                    <h4 className="alert-title">Compte de démonstration</h4>
                    <div className="text-muted">
                      <strong>Email:</strong> amadou.diop@pharma.sn<br />
                      <strong>Mot de passe:</strong> Test123!
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
