import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconLogout,
  IconPill,
  IconMapPin,
  IconPackage,
  IconUser,
  IconEdit,
  IconCheck,
  IconX
} from '@tabler/icons-react';
import authService from '../services/authService';
import stockService from '../services/stockService';
import referentielsService from '../services/referentielsService';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stock');
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      const [stockRes, medicsRes] = await Promise.all([
        stockService.getAll().catch(() => ({ data: [] })),
        referentielsService.getMedicaments().catch(() => ({ data: [] }))
      ]);
      setStocks(stockRes.data);
      setMedicaments(medicsRes.data?.data || medicsRes.data || []);
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const handleUpdateStock = async (medicamentId, quantite, prixUnitaire) => {
    try {
      await stockService.update(medicamentId, {
        quantite: parseInt(quantite),
        prix_unitaire: parseFloat(prixUnitaire)
      });
      loadData();
    } catch (error) {
      alert('Erreur mise à jour stock');
    }
  };

  if (loading) {
    return (
      <div className="page page-center">
        <div className="container container-tight py-4">
          <div className="text-center">
            <div className="mb-3">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
            <div className="text-muted">Chargement...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* Header */}
      <header className="navbar navbar-expand-md navbar-light d-print-none">
        <div className="container-xl">
          <button className="navbar-toggler" type="button">
            <span className="navbar-toggler-icon"></span>
          </button>
          <h1 className="navbar-brand navbar-brand-autodark d-none-navbar-horizontal pe-0 pe-md-3">
            <a href=".">PharmaSN</a>
          </h1>
          <div className="navbar-nav flex-row order-md-last">
            <div className="nav-item dropdown">
              <a href="#" className="nav-link d-flex lh-1 text-reset p-0" data-bs-toggle="dropdown">
                <span className="avatar avatar-sm bg-primary text-white">
                  {user?.utilisateur?.prenom?.[0]}{user?.utilisateur?.nom?.[0]}
                </span>
                <div className="d-none d-xl-block ps-2">
                  <div>{user?.utilisateur?.prenom} {user?.utilisateur?.nom}</div>
                  <div className="mt-1 small text-muted">{user?.utilisateur?.role}</div>
                </div>
              </a>
              <div className="dropdown-menu dropdown-menu-end">
                <a href="#" className="dropdown-item" onClick={handleLogout}>
                  <IconLogout className="icon dropdown-item-icon" /> Déconnexion
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <div className="page-wrapper">
        <div className="page-header d-print-none">
          <div className="container-xl">
            <div className="row g-2 align-items-center">
              <div className="col">
                <h2 className="page-title">Tableau de bord</h2>
                <div className="text-muted mt-1">
                  Pharmacie #{user?.utilisateur?.pharmacie_id}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="page-body">
          <div className="container-xl">
            {/* Tabs */}
            <div className="card">
              <div className="card-header">
                <ul className="nav nav-tabs card-header-tabs">
                  <li className="nav-item">
                    <a
                      href="#"
                      className={`nav-link ${activeTab === 'stock' ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); setActiveTab('stock'); }}
                    >
                      <IconPackage className="icon me-2" size={20} />
                      Mon Stock
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      href="#"
                      className={`nav-link ${activeTab === 'medicaments' ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); setActiveTab('medicaments'); }}
                    >
                      <IconPill className="icon me-2" size={20} />
                      Médicaments
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      href="#"
                      className={`nav-link ${activeTab === 'recherche' ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); setActiveTab('recherche'); }}
                    >
                      <IconMapPin className="icon me-2" size={20} />
                      Recherche Proximité
                    </a>
                  </li>
                </ul>
              </div>

              <div className="card-body">
                {/* Tab Stock */}
                {activeTab === 'stock' && (
                  <div>
                    <div className="mb-3">
                      <h3 className="card-title">Gestion du stock</h3>
                      <p className="text-muted">{stocks.length} médicaments en stock</p>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-vcenter card-table">
                        <thead>
                          <tr>
                            <th>Médicament</th>
                            <th>Quantité</th>
                            <th>Prix unitaire</th>
                            <th className="w-1">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stocks.map((stock) => (
                            <StockRow
                              key={stock.id}
                              stock={stock}
                              onUpdate={handleUpdateStock}
                            />
                          ))}
                        </tbody>
                      </table>
                      {stocks.length === 0 && (
                        <div className="empty">
                          <div className="empty-icon">
                            <IconPackage size={48} />
                          </div>
                          <p className="empty-title">Aucun stock disponible</p>
                          <p className="empty-subtitle text-muted">
                            Commencez par ajouter des médicaments à votre stock
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab Médicaments */}
                {activeTab === 'medicaments' && (
                  <div>
                    <div className="mb-3">
                      <h3 className="card-title">Catalogue national</h3>
                      <p className="text-muted">{medicaments.length} médicaments référencés</p>
                    </div>
                    <div className="row row-cards">
                      {medicaments.slice(0, 12).map((med, idx) => (
                        <div key={idx} className="col-md-6 col-lg-4">
                          <div className="card">
                            <div className="card-body">
                              <h3 className="card-title">{med.nom_commercial || med.dci}</h3>
                              <p className="text-muted mb-2">{med.dci}</p>
                              <div className="d-flex align-items-center">
                                <span className="badge bg-blue-lt me-2">{med.forme}</span>
                                <span className="badge bg-green-lt">{med.dosage}</span>
                              </div>
                              <div className="mt-2">
                                <small className="text-muted">{med.categorie}</small>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab Recherche */}
                {activeTab === 'recherche' && (
                  <div className="empty">
                    <div className="empty-icon">
                      <IconMapPin size={48} />
                    </div>
                    <p className="empty-title">Recherche de pharmacies proches</p>
                    <p className="empty-subtitle text-muted">
                      Fonctionnalité de géolocalisation (nécessite coordonnées GPS)
                    </p>
                    <div className="empty-action">
                      <button className="btn btn-primary">
                        <IconMapPin className="icon me-2" size={20} />
                        Activer géolocalisation
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StockRow({ stock, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [quantite, setQuantite] = useState(stock.quantite);
  const [prix, setPrix] = useState(stock.prix_unitaire);

  const handleSave = () => {
    onUpdate(stock.medicament_id, quantite, prix);
    setEditing(false);
  };

  const handleCancel = () => {
    setQuantite(stock.quantite);
    setPrix(stock.prix_unitaire);
    setEditing(false);
  };

  return (
    <tr>
      <td>
        <div className="d-flex py-1 align-items-center">
          <span className="avatar me-2 bg-primary-lt">
            <IconPill size={20} />
          </span>
          <div className="flex-fill">
            <div className="font-weight-medium">Médicament #{stock.medicament_id}</div>
          </div>
        </div>
      </td>
      <td>
        {editing ? (
          <input
            type="number"
            className="form-control form-control-sm"
            style={{ width: '100px' }}
            value={quantite}
            onChange={(e) => setQuantite(e.target.value)}
          />
        ) : (
          <span className={`badge ${quantite > 0 ? 'bg-success' : 'bg-danger'}`}>
            {quantite}
          </span>
        )}
      </td>
      <td>
        {editing ? (
          <input
            type="number"
            className="form-control form-control-sm"
            style={{ width: '120px' }}
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
          />
        ) : (
          <span>{prix} FCFA</span>
        )}
      </td>
      <td>
        {editing ? (
          <div className="btn-list">
            <button className="btn btn-sm btn-success" onClick={handleSave}>
              <IconCheck size={16} />
            </button>
            <button className="btn btn-sm btn-ghost-secondary" onClick={handleCancel}>
              <IconX size={16} />
            </button>
          </div>
        ) : (
          <button className="btn btn-sm btn-primary" onClick={() => setEditing(true)}>
            <IconEdit size={16} />
          </button>
        )}
      </td>
    </tr>
  );
}
