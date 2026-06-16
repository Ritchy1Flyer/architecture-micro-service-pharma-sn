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
  IconUsers,
  IconHome,
  IconChartBar,
  IconFileText,
  IconSettings,
  IconBell,
  IconSearch,
  IconPlus,
  IconTrash,
  IconDownload,
  IconCalendar,
  IconClipboardList
} from '@tabler/icons-react';
import authService from '../services/authService';
import stockService from '../services/stockService';
import referentielsService from '../services/referentielsService';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [stocks, setStocks] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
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

  const handleDeleteStock = (id) => {
    if (window.confirm('Confirmer la suppression ?')) {
      alert('Fonctionnalité en développement');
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
            <div className="text-muted h3">Chargement...</div>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: IconHome },
    { id: 'stock', label: 'Gestion Stock', icon: IconPackage },
    { id: 'ventes', label: 'Ventes & Facturation', icon: IconShoppingCart },
    { id: 'clients', label: 'Clients', icon: IconUsers },
    { id: 'commandes', label: 'Commandes', icon: IconClipboardList },
    { id: 'medicaments', label: 'Catalogue', icon: IconPill },
    { id: 'rapports', label: 'Rapports', icon: IconChartBar },
    { id: 'recherche', label: 'Recherche Proximité', icon: IconMapPin },
    { id: 'parametres', label: 'Paramètres', icon: IconSettings },
  ];

  return (
    <div className="page">
      {/* Sidebar */}
      <aside className={`navbar navbar-vertical navbar-expand-lg ${sidebarCollapsed ? 'navbar-collapsed' : ''}`} data-bs-theme="dark">
        <div className="container-fluid">
          <button className="navbar-toggler" type="button" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            <span className="navbar-toggler-icon"></span>
          </button>
          <h1 className="navbar-brand navbar-brand-autodark">
            <a href=".">
              <IconPill className="navbar-brand-image" size={32} />
              <span className="ms-2">PharmaSN</span>
            </a>
          </h1>
          <div className="navbar-nav flex-row d-lg-none">
            <div className="nav-item dropdown">
              <a href="#" className="nav-link d-flex lh-1 text-reset p-0" data-bs-toggle="dropdown">
                <span className="avatar avatar-sm" style={{ backgroundImage: `url(https://ui-avatars.com/api/?name=${user?.utilisateur?.prenom}+${user?.utilisateur?.nom}&background=206bc4&color=fff)` }}></span>
              </a>
            </div>
          </div>
          <div className="collapse navbar-collapse" id="sidebar-menu">
            <ul className="navbar-nav pt-lg-3">
              {menuItems.map((item) => (
                <li key={item.id} className="nav-item">
                  <a
                    className={`nav-link ${activeMenu === item.id ? 'active' : ''}`}
                    href="#"
                    onClick={(e) => { e.preventDefault(); setActiveMenu(item.id); }}
                  >
                    <span className="nav-link-icon d-md-none d-lg-inline-block">
                      <item.icon size={24} />
                    </span>
                    <span className="nav-link-title">{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      {/* Header */}
      <header className="navbar navbar-expand-md navbar-light d-print-none sticky-top">
        <div className="container-xl">
          <button className="navbar-toggler" type="button" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="navbar-nav flex-row order-md-last">
            <div className="d-none d-md-flex me-3">
              <a href="#" className="nav-link px-0">
                <IconBell size={24} />
                <span className="badge bg-red"></span>
              </a>
            </div>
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
                <a href="#" className="dropdown-item">Pharmacie #{user?.utilisateur?.pharmacie_id}</a>
                <div className="dropdown-divider"></div>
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
                <div className="page-pretitle">
                  {menuItems.find(m => m.id === activeMenu)?.label}
                </div>
                <h2 className="page-title">
                  {activeMenu === 'dashboard' ? 'Tableau de bord' : menuItems.find(m => m.id === activeMenu)?.label}
                </h2>
              </div>
              <div className="col-auto ms-auto d-print-none">
                {activeMenu === 'stock' && (
                  <button className="btn btn-primary">
                    <IconPlus size={16} className="me-1" />
                    Ajouter
                  </button>
                )}
                {activeMenu === 'ventes' && (
                  <button className="btn btn-primary">
                    <IconPlus size={16} className="me-1" />
                    Nouvelle vente
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="page-body">
          <div className="container-xl">
            {/* Dashboard */}
            {activeMenu === 'dashboard' && <DashboardHome stats={stats} stocks={stocks} setActiveMenu={setActiveMenu} />}

            {/* Gestion Stock */}
            {activeMenu === 'stock' && <StockManagement stocks={stocks} onUpdate={handleUpdateStock} onDelete={handleDeleteStock} />}

            {/* Ventes */}
            {activeMenu === 'ventes' && <VentesManagement />}

            {/* Clients */}
            {activeMenu === 'clients' && <ClientsManagement />}

            {/* Commandes */}
            {activeMenu === 'commandes' && <CommandesManagement />}

            {/* Catalogue */}
            {activeMenu === 'medicaments' && <CatalogueManagement medicaments={medicaments} />}

            {/* Rapports */}
            {activeMenu === 'rapports' && <RapportsManagement stats={stats} />}

            {/* Recherche */}
            {activeMenu === 'recherche' && <RechercheProximite />}

            {/* Paramètres */}
            {activeMenu === 'parametres' && <ParametresManagement user={user} />}
          </div>
        </div>
      </div>
    </div>
  );
}

// Composant Dashboard Home
function DashboardHome({ stats, stocks, setActiveMenu }) {
  return (
    <>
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
          </div>
        </div>
      </div>

      {/* Alertes et Actions */}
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
                      <div className="text-body">Médicament #{stock.medicament_id}</div>
                      <small className="d-block text-muted">
                        {stock.quantite === 0 ? 'Stock épuisé' : `Stock faible: ${stock.quantite} unités`}
                      </small>
                    </div>
                    <div className="col-auto">
                      <button className="btn btn-sm btn-primary" onClick={() => setActiveMenu('stock')}>
                        Gérer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Actions rapides</h3>
            </div>
            <div className="list-group list-group-flush">
              <a href="#" className="list-group-item list-group-item-action" onClick={(e) => { e.preventDefault(); setActiveMenu('ventes'); }}>
                <div className="row align-items-center">
                  <div className="col-auto">
                    <span className="avatar bg-primary-lt"><IconShoppingCart size={20} /></span>
                  </div>
                  <div className="col">
                    <div>Nouvelle vente</div>
                    <small className="text-muted">Enregistrer une transaction</small>
                  </div>
                </div>
              </a>
              <a href="#" className="list-group-item list-group-item-action" onClick={(e) => { e.preventDefault(); setActiveMenu('commandes'); }}>
                <div className="row align-items-center">
                  <div className="col-auto">
                    <span className="avatar bg-success-lt"><IconClipboardList size={20} /></span>
                  </div>
                  <div className="col">
                    <div>Passer commande</div>
                    <small className="text-muted">Commander auprès des fournisseurs</small>
                  </div>
                </div>
              </a>
              <a href="#" className="list-group-item list-group-item-action" onClick={(e) => { e.preventDefault(); setActiveMenu('rapports'); }}>
                <div className="row align-items-center">
                  <div className="col-auto">
                    <span className="avatar bg-info-lt"><IconChartBar size={20} /></span>
                  </div>
                  <div className="col">
                    <div>Générer rapport</div>
                    <small className="text-muted">Statistiques et analyses</small>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Composant Gestion Stock
function StockManagement({ stocks, onUpdate, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStocks = stocks.filter(s =>
    s.medicament_id.toString().includes(searchTerm)
  );

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Gestion du stock</h3>
        <div className="card-actions">
          <div className="input-group input-group-flat">
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="input-group-text">
              <IconSearch size={16} />
            </span>
          </div>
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
            {filteredStocks.map((stock) => (
              <StockRow
                key={stock.id}
                stock={stock}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StockRow({ stock, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [quantite, setQuantite] = useState(stock.quantite);
  const [prix, setPrix] = useState(stock.prix_unitaire);

  const handleSave = () => {
    onUpdate(stock.medicament_id, quantite, prix);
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
        <div className="d-flex align-items-center">
          <span className="avatar me-2 bg-primary-lt"><IconPill size={20} /></span>
          <div>
            <div>Médicament #{stock.medicament_id}</div>
            <small className="text-muted">Code: MED-{stock.medicament_id.toString().padStart(4, '0')}</small>
          </div>
        </div>
      </td>
      <td>
        {editing ? (
          <input type="number" className="form-control form-control-sm" style={{ width: '100px' }} value={quantite} onChange={(e) => setQuantite(e.target.value)} />
        ) : (
          <span className={`badge ${getStatusBadge()}`}>{quantite} unités</span>
        )}
      </td>
      <td>
        {editing ? (
          <input type="number" className="form-control form-control-sm" style={{ width: '120px' }} value={prix} onChange={(e) => setPrix(e.target.value)} />
        ) : (
          <span>{prix.toLocaleString()} FCFA</span>
        )}
      </td>
      <td><strong>{Math.round(valeur).toLocaleString()} FCFA</strong></td>
      <td>
        <div className="btn-list">
          {editing ? (
            <>
              <button className="btn btn-sm btn-success" onClick={handleSave}><IconCheck size={16} /></button>
              <button className="btn btn-sm btn-ghost-secondary" onClick={() => setEditing(false)}><IconX size={16} /></button>
            </>
          ) : (
            <>
              <button className="btn btn-sm btn-icon btn-ghost-primary" onClick={() => setEditing(true)}><IconEdit size={16} /></button>
              <button className="btn btn-sm btn-icon btn-ghost-danger" onClick={() => onDelete(stock.id)}><IconTrash size={16} /></button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

// Autres composants (placeholders fonctionnels)
function VentesManagement() {
  return (
    <div className="card">
      <div className="card-header"><h3 className="card-title">Ventes & Facturation</h3></div>
      <div className="card-body">
        <div className="empty">
          <div className="empty-icon"><IconShoppingCart size={48} /></div>
          <p className="empty-title">Système de vente</p>
          <p className="empty-subtitle text-muted">Enregistrer les ventes et générer des factures</p>
          <div className="empty-action"><button className="btn btn-primary"><IconPlus size={16} className="me-1" />Nouvelle vente</button></div>
        </div>
      </div>
    </div>
  );
}

function ClientsManagement() {
  return (
    <div className="card">
      <div className="card-header"><h3 className="card-title">Gestion des clients</h3></div>
      <div className="card-body">
        <div className="empty">
          <div className="empty-icon"><IconUsers size={48} /></div>
          <p className="empty-title">Base clients</p>
          <p className="empty-subtitle text-muted">Gérer les informations clients et l'historique</p>
          <div className="empty-action"><button className="btn btn-primary"><IconPlus size={16} className="me-1" />Ajouter client</button></div>
        </div>
      </div>
    </div>
  );
}

function CommandesManagement() {
  return (
    <div className="card">
      <div className="card-header"><h3 className="card-title">Gestion des commandes</h3></div>
      <div className="card-body">
        <div className="empty">
          <div className="empty-icon"><IconClipboardList size={48} /></div>
          <p className="empty-title">Commandes fournisseurs</p>
          <p className="empty-subtitle text-muted">Passer et suivre les commandes</p>
          <div className="empty-action"><button className="btn btn-primary"><IconPlus size={16} className="me-1" />Nouvelle commande</button></div>
        </div>
      </div>
    </div>
  );
}

function CatalogueManagement({ medicaments }) {
  return (
    <div className="row row-cards">
      {medicaments.slice(0, 12).map((med, idx) => (
        <div key={idx} className="col-sm-6 col-lg-4">
          <div className="card card-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <span className="bg-primary text-white avatar"><IconPill size={24} /></span>
                </div>
                <div className="col">
                  <div className="font-weight-medium">{med.nom_commercial || med.dci}</div>
                  <div className="text-muted">{med.dci}</div>
                </div>
              </div>
              <div className="mt-3">
                <span className="badge bg-blue-lt me-1">{med.forme}</span>
                <span className="badge bg-green-lt">{med.dosage}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function RapportsManagement({ stats }) {
  return (
    <div className="row row-cards">
      <div className="col-12">
        <div className="card">
          <div className="card-header"><h3 className="card-title">Rapports et statistiques</h3></div>
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body text-center">
                    <div className="h1 text-primary">{stats.totalStock}</div>
                    <div>Références en stock</div>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card">
                  <div className="card-body text-center">
                    <div className="h1 text-success">{Math.round(stats.valeurTotale).toLocaleString()}</div>
                    <div>Valeur totale (FCFA)</div>
                  </div>
                </div>
              </div>
            </div>
            <button className="btn btn-primary"><IconDownload size={16} className="me-1" />Exporter PDF</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function RechercheProximite() {
  return (
    <div className="card">
      <div className="card-body">
        <div className="empty">
          <div className="empty-icon"><IconMapPin size={48} /></div>
          <p className="empty-title">Recherche de pharmacies</p>
          <p className="empty-subtitle text-muted">Trouvez les pharmacies à proximité avec géolocalisation</p>
          <div className="empty-action"><button className="btn btn-primary"><IconMapPin size={16} className="me-1" />Activer géolocalisation</button></div>
        </div>
      </div>
    </div>
  );
}

function ParametresManagement({ user }) {
  return (
    <div className="row row-cards">
      <div className="col-12">
        <div className="card">
          <div className="card-header"><h3 className="card-title">Paramètres de la pharmacie</h3></div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Nom de la pharmacie</label>
              <input type="text" className="form-control" defaultValue="Pharmacie Exemple" />
            </div>
            <div className="mb-3">
              <label className="form-label">Adresse</label>
              <input type="text" className="form-control" placeholder="Adresse complète" />
            </div>
            <div className="mb-3">
              <label className="form-label">Téléphone</label>
              <input type="tel" className="form-control" placeholder="+221 XX XXX XX XX" />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" defaultValue={user?.utilisateur?.email} />
            </div>
            <button className="btn btn-primary">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  );
}
