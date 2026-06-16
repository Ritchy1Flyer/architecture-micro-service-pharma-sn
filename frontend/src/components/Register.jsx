import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconUserPlus, IconAlertCircle } from '@tabler/icons-react';
import authService from '../services/authService';

export default function Register() {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: 'pharmacien',
    pharmacie_id: 1
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authService.register(formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'inscription");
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
            <h2 className="h2 text-center mb-4">Créer un compte</h2>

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
              <div className="row mb-3">
                <div className="col">
                  <label className="form-label">Nom</label>
                  <input
                    name="nom"
                    type="text"
                    className="form-control"
                    placeholder="Nom"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="col">
                  <label className="form-label">Prénom</label>
                  <input
                    name="prenom"
                    type="text"
                    className="form-control"
                    placeholder="Prénom"
                    value={formData.prenom}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  name="email"
                  type="email"
                  className="form-control"
                  placeholder="email@exemple.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Mot de passe</label>
                <input
                  name="password"
                  type="password"
                  className="form-control"
                  placeholder="Mot de passe"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Confirmer mot de passe</label>
                <input
                  name="password_confirmation"
                  type="password"
                  className="form-control"
                  placeholder="Confirmer le mot de passe"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Rôle</label>
                <select
                  name="role"
                  className="form-select"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="pharmacien">Pharmacien</option>
                  <option value="patient">Patient</option>
                  <option value="admin">Administrateur</option>
                </select>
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
                    <IconUserPlus className="icon me-2" size={20} />
                  )}
                  S'inscrire
                </button>
              </div>
            </form>
          </div>
        </div>
        <div className="text-center text-muted mt-3">
          Déjà un compte ?{' '}
          <a href="#" onClick={() => navigate('/login')} tabIndex="-1">
            Se connecter
          </a>
        </div>
      </div>
    </div>
  );
}
