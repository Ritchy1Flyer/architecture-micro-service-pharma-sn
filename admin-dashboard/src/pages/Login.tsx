import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconLogin, IconAlertCircle } from '@tabler/icons-react';
import { useAuth } from '../hooks/useAuth';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Identifiants invalides');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page page-center" style={{ background: 'var(--tblr-body-bg)' }}>
      <div className="container py-4">
        <div className="row align-items-center justify-content-center">
          <div className="col-lg-5">
            <div className="card card-md">
              <div className="card-body">
                <div className="text-center mb-4">
                  <h1 className="text-primary display-6">PharmaSN</h1>
                  <p className="text-muted">Plateforme d'administration</p>
                </div>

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

                <form onSubmit={handleSubmit}>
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
                    <label className="form-label">Mot de passe</label>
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
                  <div className="form-footer">
                    <button type="submit" className="btn btn-primary w-100" disabled={loading}>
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

                <div className="text-center mt-3">
                  <div className="alert alert-info">
                    <div className="small">
                      <strong>Compte de test :</strong><br />
                      Email: amadou.diop@pharma.sn<br />
                      Mot de passe: Test123!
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
};
