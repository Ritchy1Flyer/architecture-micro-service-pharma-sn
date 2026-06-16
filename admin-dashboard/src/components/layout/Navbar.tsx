import { IconBell, IconLogout } from '@tabler/icons-react';
import { useAuth } from '../../hooks/useAuth';

export const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Erreur lors de la déconnexion', error);
    }
  };

  return (
    <header className="navbar navbar-expand-md navbar-light d-print-none sticky-top" style={{ marginLeft: '15rem', borderBottom: '1px solid var(--tblr-border-color)' }}>
      <div className="container-xl">
        <div className="navbar-nav flex-row order-md-last ms-auto">
          <div className="nav-item d-none d-md-flex me-3">
            <div className="btn-list">
              <a href="#" className="btn btn-icon">
                <IconBell size={24} />
                <span className="badge bg-red"></span>
              </a>
            </div>
          </div>
          <div className="nav-item dropdown">
            <a href="#" className="nav-link d-flex lh-1 text-reset p-0" data-bs-toggle="dropdown" aria-label="Menu utilisateur">
              <span className="avatar avatar-sm" style={{ backgroundImage: `url(https://ui-avatars.com/api/?name=${user?.prenom}+${user?.nom}&background=16A34A&color=fff)` }}></span>
              <div className="d-none d-xl-block ps-2">
                <div className="small">{user?.prenom} {user?.nom}</div>
                <div className="text-muted small">{user?.role}</div>
              </div>
            </a>
            <div className="dropdown-menu dropdown-menu-end dropdown-menu-arrow">
              <a href="#" className="dropdown-item">Profil</a>
              <a href="#" className="dropdown-item">Paramètres</a>
              <div className="dropdown-divider"></div>
              <a href="#" className="dropdown-item" onClick={handleLogout}>
                <IconLogout className="icon dropdown-item-icon me-2" size={18} />
                Déconnexion
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
