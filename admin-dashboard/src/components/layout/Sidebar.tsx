import { IconHome, IconBuildingStore, IconPill, IconPackage, IconSearch, IconUser, IconChartBar } from '@tabler/icons-react';
import { Link, useLocation } from 'react-router-dom';

const menuItems = [
  { path: '/', label: 'Tableau de bord', icon: IconHome },
  { path: '/pharmacies', label: 'Pharmacies', icon: IconBuildingStore },
  { path: '/medicaments', label: 'Médicaments', icon: IconPill },
  { path: '/stock', label: 'Stock / Disponibilité', icon: IconPackage },
  { path: '/recherche', label: 'Recherche', icon: IconSearch },
  { path: '/profil', label: 'Profil', icon: IconUser },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="navbar navbar-vertical navbar-expand-lg" style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: '15rem', zIndex: 1030 }}>
      <div className="container-fluid">
        <button className="navbar-toggler" type="button">
          <span className="navbar-toggler-icon"></span>
        </button>
        <h1 className="navbar-brand navbar-brand-autodark">
          <Link to="/">
            <span className="text-primary fw-bold">PharmaSN</span>
            <span className="d-block small text-muted">Admin</span>
          </Link>
        </h1>
        <div className="navbar-nav flex-column pt-lg-3">
          {menuItems.map((item) => (
            <div key={item.path} className="nav-item">
              <Link
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                <span className="nav-link-icon d-md-none d-lg-inline-block">
                  <item.icon size={24} />
                </span>
                <span className="nav-link-title">{item.label}</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
