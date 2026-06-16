import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconLogout,
  IconPill,
  IconMapPin,
  IconPackage,
  IconEdit,
  IconCheck,
  IconX,
  IconTrendingUp,
  IconTrendingDown,
  IconAlertCircle,
  IconShoppingCart,
  IconCurrencyDollar,
  IconUsers
} from '@tabler/icons-react';
import authService from '../services/authService';
import stockService from '../services/stockService';
import referentielsService from '../services/referentielsService';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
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

  // Calcul des statistiques
  const stats = {
    totalStock: stocks.length,
    stockFaible: stocks.filter(s => s.quantite < 10).length,
    stockEpuise: stocks.filter(s => s.quantite === 0).length,
    valeurTotale: stocks.reduce((sum, s) => sum + (s.quantite * s.prix_unitaire), 0)
  };

  if (loading) {
    return (
      <div className="page page-center">
        <div className="container py-4">
          <div className="text-center">
            <div className="mb-3">
              <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}></div>
            </div>
            <div className="text-muted h3">Chargement du tableau de bord...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      {/* Header */}
      <header className="navbar navbar-expand-md navbar-light d-print-none sticky-top">
        <div className="container-xl">
          <button className="navbar-toggler" type="button">
            <span className="navbar-toggler-icon"></span>
          </button>
          <h1 className="navbar-brand navbar-brand-autodark d-none-navbar-horizontal pe-0 pe-md-3">
            <a href=".">
              <IconPill className="navbar-brand-image" size={32} />
              PharmaSN
            </a>
          </h1>
          <div className="navbar-nav flex-row order-md-last">
            <div className="nav-item dropdown">
              <a href="#" className="nav-link d-flex lh-1 text-reset p-0" data-bs-toggle="dropdown">
                <span className="avatar avatar-sm" style={{ backgroundImage: `url(https://ui-avatars.com/api/?name=${user?.utilisateur?.prenom}+${user?.utilisateur?.nom}&background=206bc4&color=fff)` }}></span>
                <div className="d-none d-xl-block ps-2">
                  <div>{user?.utilisateur?.prenom} {user?.utilisateur?.nom}</div>
                  <div className="mt-1 small text-muted">{user?.utilisateur?.role}</div>
                </div>
              </a>
              <div className="dropdown-menu dropdown-menu-end dropdown-menu-arrow">
                <a href="#" className="dropdown-item">Profil</a>
                <a href="#" className="dropdown-item">Paramètres</a>
                <div className="dropdown-divider"></div>
                <a href="#" className="dropdown-item" onClick={handleLogout}>
                  <IconLogout className="icon dropdown-item-icon" /> Déconnexion
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Page Header */}
      <div className="page-wrapper">
        <div className="page-header d-print-none">
          <div className="container-xl">
            <div className="row g-2 align-items-center">
              <div className="col">
                <div className="page-pretitle">Vue d'ensemble</div>
                <h2 className="page-title">Tableau de bord</h2>
              </div>
              <div className="col-auto ms-auto d-print-none">
                <div className="btn-list">
                  <span className="d-none d-sm-inline">
                    <a href="#" className="btn">
                      Pharmacie #{user?.utilisateur?.pharmacie_id}
                    </a>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Body */}
        <div className="page-body">
          <div className="container-xl">
            {/* Tabs Navigation */}
            <div className="row row-cards mb-3">
              <div className="col-12">
                <div className="card">
                  <div className="card-header">
                    <ul className="nav nav-tabs card-header-tabs" data-bs-toggle="tabs">
                      <li className="nav-item">
                        <a
                          href="#tabs-home"
                          className={`nav-link ${activeTab === 'home' ? 'active' : ''}`}
                          onClick={(e) => { e.preventDefault(); setActiveTab('home'); }}
                        >
                          <IconPackage className="icon me-2" size={20} />
                          Accueil
                        </a>
                      </li>
                      <li className="nav-item">
                        <a
                          href="#tabs-stock"
                          className={`nav-link ${activeTab === 'stock' ? 'active' : ''}`}
                          onClick={(e) => { e.preventDefault(); setActiveTab('stock'); }}
                        >
                          <IconPackage className="icon me-2" size={20} />
                          Mon Stock
                        </a>
                      </li>
                      <li className="nav-item">
                        <a
                          href="#tabs-medicaments"
                          className={`nav-link ${activeTab === 'medicaments' ? 'active' : ''}`}
                          onClick={(e) => { e.preventDefault(); setActiveTab('medicaments'); }}
                        >
                          <IconPill className="icon me-2" size={20} />
                          Médicaments
                        </a>
                      </li>
                      <li className="nav-item">
                        <a
                          href="#tabs-recherche"
                          className={`nav-link ${activeTab === 'recherche' ? 'active' : ''}`}
                          onClick={(e) => { e.preventDefault(); setActiveTab('recherche'); }}
                        >
                          <IconMapPin className="icon me-2" size={20} />
                          Recherche
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
              {/* Accueil */}
              {activeTab === 'home' && (
                <div className="tab-pane active">
                  {/* Statistiques */}
                  <div className="row row-deck row-cards mb-3">
                    <div className="col-sm-6 col-lg-3">
                      <div className="card">
                        <div className="card-body">
                          <div className="d-flex align-items-center">
                            <div className="subheader">Total stock</div>
                          </div>
                          <div className="d-flex align-items-baseline">
                            <div className="h1 mb-0 me-2">{stats.totalStock}</div>
                            <div className="me-auto">
                              <span className="text-green d-inline-flex align-items-center lh-1">
                                <IconTrendingUp size={16} className="me-1" />
                                +12%
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="card-chart-bg">
                          <div className="progress progress-sm">
                            <div className="progress-bar bg-primary" style={{ width: '80%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6 col-lg-3">
                      <div className="card">
                        <div className="card-body">
                          <div className="d-flex align-items-center">
                            <div className="subheader">Stock faible</div>
                          </div>
                          <div className="d-flex align-items-baseline">
                            <div className="h1 mb-0 me-2">{stats.stockFaible}</div>
                            <div className="me-auto">
                              <span className="text-yellow d-inline-flex align-items-center lh-1">
                                <IconAlertCircle size={16} className="me-1" />
                                Alerte
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="card-chart-bg">
                          <div className="progress progress-sm">
                            <div className="progress-bar bg-warning" style={{ width: '45%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6 col-lg-3">
                      <div className="card">
                        <div className="card-body">
                          <div className="d-flex align-items-center">
                            <div className="subheader">Stock épuisé</div>
                          </div>
                          <div className="d-flex align-items-baseline">
                            <div className="h1 mb-0 me-2">{stats.stockEpuise}</div>
                            <div className="me-auto">
                              <span className="text-red d-inline-flex align-items-center lh-1">
                                <IconTrendingDown size={16} className="me-1" />
                                Critique
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="card-chart-bg">
                          <div className="progress progress-sm">
                            <div className="progress-bar bg-danger" style={{ width: '25%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-sm-6 col-lg-3">
                      <div className="card">
                        <div className="card-body">
                          <div className="d-flex align-items-center">
                            <div className="subheader">Valeur totale</div>
                          </div>
                          <div className="d-flex align-items-baseline">
                            <div className="h1 mb-0 me-2">{Math.round(stats.valeurTotale).toLocaleString()}</div>
                            <div className="me-auto">
                              <span className="text-muted">FCFA</span>
                            </div>
                          </div>
                        </div>
                        <div className="card-chart-bg">
                          <div className="progress progress-sm">
                            <div className="progress-bar bg-success" style={{ width: '60%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Alertes et Actions rapides */}
                  <div className="row row-cards">
                    <div className="col-lg-8">
                      <div className="card">
                        <div className="card-header">
                          <h3 className="card-title">Alertes stock</h3>
                        </div>
                        <div className="list-group list-group-flush">
                          {stocks.filter(s => s.quantite < 10).slice(0, 5).map((stock) => (
                            <div key={stock.id} className="list-group-item">
                              <div className="row align-items-center">
                                <div className="col-auto">
                                  <span className={`badge ${stock.quantite === 0 ? 'bg-red' : 'bg-yellow'}`}></span>
                                </div>
                                <div className="col text-truncate">
                                  <a href="#" className="text-body d-block">Médicament #{stock.medicament_id}</a>
                                  <small className="d-block text-muted text-truncate mt-n1">
                                    {stock.quantite === 0 ? 'Stock épuisé' : `Stock faible: ${stock.quantite} unités`}
                                  </small>
                                </div>
                                <div className="col-auto">
                                  <a href="#" className="btn btn-sm btn-primary" onClick={(e) => { e.preventDefault(); setActiveTab('stock'); }}>
                                    Gérer
                                  </a>
                                </div>
                              </div>
                            </div>
                          ))}
                          {stocks.filter(s => s.quantite < 10).length === 0 && (
                            <div className="list-group-item text-center text-muted py-4">
                              <IconCheck size={32} className="mb-2" />
                              <div>Aucune alerte stock</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="card">
                        <div className="card-header">
                          <h3 className="card-title">Actions rapides</h3>
                        </div>
                        <div className="card-body">
                          <div className="divide-y">
                            <div>
                              <div className="row">
                                <div className="col-auto">
                                  <span className="avatar bg-primary-lt">
                                    <IconShoppingCart size={24} />
                                  </span>
                                </div>
                                <div className="col">
                                  <div className="text-truncate">
                                    <strong>Nouvelle commande</strong>
                                  </div>
                                  <div className="text-muted">Ajouter des médicaments</div>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="row mt-3 pt-3">
                                <div className="col-auto">
                                  <span className="avatar bg-success-lt">
                                    <IconPill size={24} />
                                  </span>
                                </div>
                                <div className="col">
                                  <div className="text-truncate">
                                    <strong>Catalogue</strong>
                                  </div>
                                  <div className="text-muted">{medicaments.length} médicaments</div>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="row mt-3 pt-3">
                                <div className="col-auto">
                                  <span className="avatar bg-info-lt">
                                    <IconMapPin size={24} />
                                  </span>
                                </div>
                                <div className="col">
                                  <div className="text-truncate">
                                    <strong>Recherche</strong>
                                  </div>
                                  <div className="text-muted">Pharmacies à proximité</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Mon Stock */}
              {activeTab === 'stock' && (
                <div className="tab-pane active">
                  <div className="card">
                    <div className="card-header">
                      <h3 className="card-title">Gestion du stock</h3>
                      <div className="card-actions">
                        <a href="#" className="btn btn-primary">
                          <IconPackage size={16} className="me-1" />
                          Ajouter un médicament
                        </a>
                      </div>
                    </div>
                    <div className="table-responsive">
                      <table className="table table-vcenter card-table table-striped">
                        <thead>
                          <tr>
                            <th>Médicament</th>
                            <th>Quantité</th>
                            <th>Prix unitaire</th>
                            <th>Valeur</th>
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
                          <div className="empty-action">
                            <a href="#" className="btn btn-primary">
                              <IconPackage size={16} className="me-1" />
                              Ajouter un médicament
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Médicaments */}
              {activeTab === 'medicaments' && (
                <div className="tab-pane active">
                  <div className="row row-cards">
                    {medicaments.slice(0, 12).map((med, idx) => (
                      <div key={idx} className="col-sm-6 col-lg-4">
                        <div className="card card-sm">
                          <div className="card-body">
                            <div className="row align-items-center">
                              <div className="col-auto">
                                <span className="bg-primary text-white avatar">
                                  <IconPill size={24} />
                                </span>
                              </div>
                              <div className="col">
                                <div className="font-weight-medium">
                                  {med.nom_commercial || med.dci}
                                </div>
                                <div className="text-muted">{med.dci}</div>
                              </div>
                            </div>
                            <div className="mt-3">
                              <div className="d-flex mb-2">
                                <span className="badge bg-blue-lt me-1">{med.forme}</span>
                                <span className="badge bg-green-lt me-1">{med.dosage}</span>
                              </div>
                              <small className="text-muted">{med.categorie}</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {medicaments.length > 12 && (
                    <div className="mt-4 text-center">
                      <button className="btn btn-outline-primary">
                        Voir plus de médicaments
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Recherche */}
              {activeTab === 'recherche' && (
                <div className="tab-pane active">
                  <div className="card">
                    <div className="card-body">
                      <div className="empty">
                        <div className="empty-icon">
                          <IconMapPin size={48} />
                        </div>
                        <p className="empty-title">Recherche de pharmacies proches</p>
                        <p className="empty-subtitle text-muted">
                          Trouvez les pharmacies à proximité avec le médicament que vous recherchez
                        </p>
                        <div className="empty-action">
                          <button className="btn btn-primary">
                            <IconMapPin className="icon me-2" size={20} />
                            Activer la géolocalisation
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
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

  const valeur = quantite * prix;
  const getStatusBadge = () => {
    if (quantite === 0) return 'bg-danger';
    if (quantite < 10) return 'bg-warning';
    return 'bg-success';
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
            <div className="text-muted">
              <small>Code: MED-{stock.medicament_id.toString().padStart(4, '0')}</small>
            </div>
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
            min="0"
          />
        ) : (
          <span className={`badge ${getStatusBadge()}`}>
            {quantite} unités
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
            min="0"
            step="0.01"
          />
        ) : (
          <span>{prix.toLocaleString()} FCFA</span>
        )}
      </td>
      <td>
        <strong>{Math.round(valeur).toLocaleString()} FCFA</strong>
      </td>
      <td>
        {editing ? (
          <div className="btn-list">
            <button className="btn btn-sm btn-success" onClick={handleSave} title="Sauvegarder">
              <IconCheck size={16} />
            </button>
            <button className="btn btn-sm btn-ghost-secondary" onClick={handleCancel} title="Annuler">
              <IconX size={16} />
            </button>
          </div>
        ) : (
          <button className="btn btn-sm btn-icon btn-ghost-primary" onClick={() => setEditing(true)} title="Modifier">
            <IconEdit size={16} />
          </button>
        )}
      </td>
    </tr>
  );
}
