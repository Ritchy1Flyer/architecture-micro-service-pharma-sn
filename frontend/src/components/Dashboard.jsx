import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IconLogout, IconPill, IconMapPin, IconPackage, IconEdit, IconCheck, IconX,
  IconTrendingUp, IconTrendingDown, IconAlertCircle, IconShoppingCart,
  IconCurrencyDollar, IconUsers, IconHome, IconChartBar, IconFileText,
  IconSettings, IconBell, IconSearch, IconPlus, IconTrash, IconDownload,
  IconCalendar, IconClipboardList, IconPrinter, IconEye, IconFilter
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

  // États pour les modules
  const [ventes, setVentes] = useState([]);
  const [clients, setClients] = useState([]);
  const [commandes, setCommandes] = useState([]);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setUser(currentUser);
    loadData();
    loadMockData();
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

  const loadMockData = () => {
    // Données de démonstration pour les ventes
    setVentes([
      { id: 1, date: '2026-06-16', client: 'Fatou Sall', montant: 15000, statut: 'payé' },
      { id: 2, date: '2026-06-16', client: 'Moussa Ndiaye', montant: 8500, statut: 'payé' },
      { id: 3, date: '2026-06-15', client: 'Awa Diop', montant: 22000, statut: 'en attente' },
      { id: 4, date: '2026-06-15', client: 'Cheikh Fall', montant: 12500, statut: 'payé' },
      { id: 5, date: '2026-06-14', client: 'Mariama Ba', montant: 9800, statut: 'payé' },
    ]);

    // Données clients
    setClients([
      { id: 1, nom: 'Fatou Sall', telephone: '+221 77 123 45 67', email: 'fatou@email.sn', derniere_visite: '2026-06-16' },
      { id: 2, nom: 'Moussa Ndiaye', telephone: '+221 76 234 56 78', email: 'moussa@email.sn', derniere_visite: '2026-06-16' },
      { id: 3, nom: 'Awa Diop', telephone: '+221 78 345 67 89', email: 'awa@email.sn', derniere_visite: '2026-06-15' },
      { id: 4, nom: 'Cheikh Fall', telephone: '+221 77 456 78 90', email: 'cheikh@email.sn', derniere_visite: '2026-06-15' },
      { id: 5, nom: 'Mariama Ba', telephone: '+221 76 567 89 01', email: 'mariama@email.sn', derniere_visite: '2026-06-14' },
    ]);

    // Données commandes
    setCommandes([
      { id: 1, fournisseur: 'Laborex Sénégal', date: '2026-06-10', montant: 850000, statut: 'livrée', articles: 25 },
      { id: 2, fournisseur: 'PharmaDistrib', date: '2026-06-12', montant: 450000, statut: 'en cours', articles: 15 },
      { id: 3, fournisseur: 'MedSupply', date: '2026-06-14', montant: 320000, statut: 'en attente', articles: 12 },
    ]);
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
      setStocks(stocks.filter(s => s.id !== id));
      alert('Stock supprimé avec succès');
    }
  };

  // Calcul des statistiques
  const stats = {
    totalStock: stocks.length,
    stockFaible: stocks.filter(s => s.quantite < 10).length,
    stockEpuise: stocks.filter(s => s.quantite === 0).length,
    valeurTotale: stocks.reduce((sum, s) => sum + (s.quantite * s.prix_unitaire), 0),
    ventesJour: ventes.filter(v => v.date === '2026-06-16').reduce((sum, v) => sum + v.montant, 0),
    clientsActifs: clients.length,
    commandesEnCours: commandes.filter(c => c.statut === 'en cours').length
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
      <aside className="navbar navbar-vertical navbar-expand-lg" data-bs-theme="dark">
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
                <a href="#" className="dropdown-item" onClick={(e) => { e.preventDefault(); setActiveMenu('parametres'); }}>Profil</a>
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
                <div className="page-pretitle">{menuItems.find(m => m.id === activeMenu)?.label}</div>
                <h2 className="page-title">
                  {activeMenu === 'dashboard' ? 'Tableau de bord' : menuItems.find(m => m.id === activeMenu)?.label}
                </h2>
              </div>
              <div className="col-auto ms-auto d-print-none">
                {activeMenu === 'stock' && (
                  <button className="btn btn-primary" onClick={() => alert('Fonctionnalité à venir')}>
                    <IconPlus size={16} className="me-1" />
                    Ajouter
                  </button>
                )}
                {activeMenu === 'ventes' && (
                  <button className="btn btn-primary" onClick={() => alert('Nouvelle vente - Fonctionnalité à venir')}>
                    <IconPlus size={16} className="me-1" />
                    Nouvelle vente
                  </button>
                )}
                {activeMenu === 'clients' && (
                  <button className="btn btn-primary" onClick={() => alert('Ajouter client - Fonctionnalité à venir')}>
                    <IconPlus size={16} className="me-1" />
                    Nouveau client
                  </button>
                )}
                {activeMenu === 'commandes' && (
                  <button className="btn btn-primary" onClick={() => alert('Nouvelle commande - Fonctionnalité à venir')}>
                    <IconPlus size={16} className="me-1" />
                    Nouvelle commande
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="page-body">
          <div className="container-xl">
            {activeMenu === 'dashboard' && <DashboardHome stats={stats} stocks={stocks} ventes={ventes} setActiveMenu={setActiveMenu} />}
            {activeMenu === 'stock' && <StockManagement stocks={stocks} onUpdate={handleUpdateStock} onDelete={handleDeleteStock} />}
            {activeMenu === 'ventes' && <VentesManagement ventes={ventes} />}
            {activeMenu === 'clients' && <ClientsManagement clients={clients} />}
            {activeMenu === 'commandes' && <CommandesManagement commandes={commandes} />}
            {activeMenu === 'medicaments' && <CatalogueManagement medicaments={medicaments} />}
            {activeMenu === 'rapports' && <RapportsManagement stats={stats} ventes={ventes} stocks={stocks} />}
            {activeMenu === 'recherche' && <RechercheProximite />}
            {activeMenu === 'parametres' && <ParametresManagement user={user} />}
          </div>
        </div>
      </div>
    </div>
  );
}

// Dashboard Home
function DashboardHome({ stats, stocks, ventes, setActiveMenu }) {
  return (
    <>
      <div className="row row-deck row-cards mb-3">
        <div className="col-sm-6 col-lg-3">
          <div className="card card-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <span className="bg-primary text-white avatar"><IconPackage /></span>
                </div>
                <div className="col">
                  <div className="font-weight-medium">{stats.totalStock} Produits</div>
                  <div className="text-muted">Total stock</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card card-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <span className="bg-success text-white avatar"><IconCurrencyDollar /></span>
                </div>
                <div className="col">
                  <div className="font-weight-medium">{stats.ventesJour.toLocaleString()} FCFA</div>
                  <div className="text-muted">Ventes du jour</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card card-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <span className="bg-info text-white avatar"><IconUsers /></span>
                </div>
                <div className="col">
                  <div className="font-weight-medium">{stats.clientsActifs}</div>
                  <div className="text-muted">Clients actifs</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-lg-3">
          <div className="card card-sm">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <span className="bg-warning text-white avatar"><IconAlertCircle /></span>
                </div>
                <div className="col">
                  <div className="font-weight-medium">{stats.stockFaible + stats.stockEpuise}</div>
                  <div className="text-muted">Alertes stock</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row row-cards">
        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Ventes récentes</h3>
            </div>
            <div className="list-group list-group-flush">
              {ventes.slice(0, 5).map((vente) => (
                <div key={vente.id} className="list-group-item">
                  <div className="row align-items-center">
                    <div className="col-auto">
                      <span className="avatar">{vente.client[0]}</span>
                    </div>
                    <div className="col text-truncate">
                      <div className="text-body">{vente.client}</div>
                      <small className="text-muted">{vente.date}</small>
                    </div>
                    <div className="col-auto">
                      <div className="text-end">
                        <div>{vente.montant.toLocaleString()} FCFA</div>
                        <span className={`badge ${vente.statut === 'payé' ? 'bg-success' : 'bg-warning'}`}>
                          {vente.statut}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="card-footer">
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveMenu('ventes'); }}>Voir toutes les ventes →</a>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Alertes stock</h3>
            </div>
            <div className="list-group list-group-flush">
              {stocks.filter(s => s.quantite < 10).map((stock) => (
                <div key={stock.id} className="list-group-item">
                  <div className="row align-items-center">
                    <div className="col-auto">
                      <span className={`badge ${stock.quantite === 0 ? 'bg-danger' : 'bg-warning'}`}></span>
                    </div>
                    <div className="col text-truncate">
                      <div>Médicament #{stock.medicament_id}</div>
                      <small className="text-muted">
                        {stock.quantite === 0 ? 'Stock épuisé' : `${stock.quantite} unités restantes`}
                      </small>
                    </div>
                    <div className="col-auto">
                      <button className="btn btn-sm btn-primary" onClick={() => setActiveMenu('stock')}>Réapprovisionner</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Stock Management
function StockManagement({ stocks, onUpdate, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredStocks = stocks.filter(s => s.medicament_id.toString().includes(searchTerm));

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Gestion du stock</h3>
        <div className="card-actions">
          <div className="input-group input-group-flat">
            <input type="text" className="form-control form-control-sm" placeholder="Rechercher..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <span className="input-group-text"><IconSearch size={16} /></span>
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
              <StockRow key={stock.id} stock={stock} onUpdate={onUpdate} onDelete={onDelete} />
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

// Ventes Management
function VentesManagement({ ventes }) {
  const [filterStatut, setFilterStatut] = useState('tous');
  const filteredVentes = filterStatut === 'tous' ? ventes : ventes.filter(v => v.statut === filterStatut);
  const totalVentes = filteredVentes.reduce((sum, v) => sum + v.montant, 0);

  return (
    <>
      <div className="row mb-3">
        <div className="col">
          <div className="btn-group" role="group">
            <button className={`btn ${filterStatut === 'tous' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilterStatut('tous')}>
              Toutes ({ventes.length})
            </button>
            <button className={`btn ${filterStatut === 'payé' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilterStatut('payé')}>
              Payées ({ventes.filter(v => v.statut === 'payé').length})
            </button>
            <button className={`btn ${filterStatut === 'en attente' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setFilterStatut('en attente')}>
              En attente ({ventes.filter(v => v.statut === 'en attente').length})
            </button>
          </div>
        </div>
        <div className="col-auto">
          <div className="badge bg-primary-lt p-3">Total: {totalVentes.toLocaleString()} FCFA</div>
        </div>
      </div>

      <div className="card">
        <div className="table-responsive">
          <table className="table table-vcenter card-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Client</th>
                <th>Montant</th>
                <th>Statut</th>
                <th className="w-1">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVentes.map((vente) => (
                <tr key={vente.id}>
                  <td><IconCalendar size={16} className="me-1" />{vente.date}</td>
                  <td>{vente.client}</td>
                  <td><strong>{vente.montant.toLocaleString()} FCFA</strong></td>
                  <td><span className={`badge ${vente.statut === 'payé' ? 'bg-success' : 'bg-warning'}`}>{vente.statut}</span></td>
                  <td>
                    <div className="btn-list">
                      <button className="btn btn-sm btn-icon btn-ghost-primary" title="Voir"><IconEye size={16} /></button>
                      <button className="btn btn-sm btn-icon btn-ghost-info" title="Imprimer"><IconPrinter size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// Clients Management
function ClientsManagement({ clients }) {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredClients = clients.filter(c =>
    c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.telephone.includes(searchTerm) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="row mb-3">
        <div className="col">
          <div className="input-group">
            <input type="text" className="form-control" placeholder="Rechercher un client..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button className="btn btn-icon" type="button"><IconSearch size={20} /></button>
          </div>
        </div>
      </div>

      <div className="row row-cards">
        {filteredClients.map((client) => (
          <div key={client.id} className="col-md-6 col-lg-4">
            <div className="card">
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  <span className="avatar avatar-lg me-3" style={{ backgroundImage: `url(https://ui-avatars.com/api/?name=${client.nom}&background=random)` }}></span>
                  <div>
                    <div className="h3 m-0">{client.nom}</div>
                    <div className="text-muted"><small>Dernière visite: {client.derniere_visite}</small></div>
                  </div>
                </div>
                <div className="mb-2"><IconUsers size={16} className="me-2" />{client.telephone}</div>
                <div className="mb-3"><IconFileText size={16} className="me-2" />{client.email}</div>
                <div className="btn-list">
                  <button className="btn btn-sm btn-primary"><IconEye size={16} className="me-1" />Voir détails</button>
                  <button className="btn btn-sm btn-outline-primary"><IconEdit size={16} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// Commandes Management
function CommandesManagement({ commandes }) {
  return (
    <div className="row row-cards">
      {commandes.map((commande) => (
        <div key={commande.id} className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="row align-items-center">
                <div className="col-auto">
                  <span className="avatar avatar-lg bg-primary-lt"><IconClipboardList size={32} /></span>
                </div>
                <div className="col">
                  <div className="h3 m-0">{commande.fournisseur}</div>
                  <div className="text-muted">
                    <IconCalendar size={16} className="me-1" />
                    {commande.date} • {commande.articles} articles
                  </div>
                </div>
                <div className="col-auto">
                  <div className="text-end">
                    <div className="h2 m-0">{commande.montant.toLocaleString()} FCFA</div>
                    <span className={`badge ${
                      commande.statut === 'livrée' ? 'bg-success' :
                      commande.statut === 'en cours' ? 'bg-info' : 'bg-warning'
                    }`}>{commande.statut}</span>
                  </div>
                </div>
                <div className="col-auto">
                  <div className="btn-list">
                    <button className="btn btn-primary"><IconEye size={16} className="me-1" />Détails</button>
                    <button className="btn btn-outline-primary"><IconPrinter size={16} /></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Catalogue Management
function CatalogueManagement({ medicaments }) {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredMeds = medicaments.filter(m =>
    m.nom_commercial?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.dci?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="row mb-3">
        <div className="col">
          <div className="input-group">
            <input type="text" className="form-control" placeholder="Rechercher un médicament..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <button className="btn btn-icon" type="button"><IconSearch size={20} /></button>
          </div>
        </div>
      </div>

      <div className="row row-cards">
        {filteredMeds.map((med, idx) => (
          <div key={idx} className="col-sm-6 col-lg-4">
            <div className="card">
              <div className="card-body">
                <div className="d-flex align-items-center mb-3">
                  <span className="avatar avatar-lg bg-primary text-white me-3"><IconPill size={32} /></span>
                  <div>
                    <div className="h4 m-0">{med.nom_commercial || med.dci}</div>
                    <div className="text-muted">{med.dci}</div>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="badge bg-blue-lt me-1">{med.forme}</span>
                  <span className="badge bg-green-lt me-1">{med.dosage}</span>
                </div>
                <div className="text-muted"><small>{med.categorie}</small></div>
              </div>
              <div className="card-footer">
                <button className="btn btn-sm btn-primary w-100"><IconPlus size={16} className="me-1" />Ajouter au stock</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// Rapports Management
function RapportsManagement({ stats, ventes, stocks }) {
  return (
    <>
      <div className="row row-cards mb-3">
        <div className="col-md-6 col-lg-3">
          <div className="card">
            <div className="card-body text-center">
              <div className="h1 text-primary">{ventes.reduce((sum, v) => sum + v.montant, 0).toLocaleString()}</div>
              <div>Chiffre d'affaires total (FCFA)</div>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-3">
          <div className="card">
            <div className="card-body text-center">
              <div className="h1 text-success">{ventes.length}</div>
              <div>Nombre de ventes</div>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-3">
          <div className="card">
            <div className="card-body text-center">
              <div className="h1 text-info">{stocks.length}</div>
              <div>Produits en stock</div>
            </div>
          </div>
        </div>
        <div className="col-md-6 col-lg-3">
          <div className="card">
            <div className="card-body text-center">
              <div className="h1 text-warning">{Math.round(ventes.reduce((sum, v) => sum + v.montant, 0) / ventes.length).toLocaleString()}</div>
              <div>Panier moyen (FCFA)</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Générer un rapport</h3>
        </div>
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-4">
              <label className="form-label">Type de rapport</label>
              <select className="form-select">
                <option>Ventes journalières</option>
                <option>Ventes mensuelles</option>
                <option>État des stocks</option>
                <option>Clients actifs</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Date de début</label>
              <input type="date" className="form-control" defaultValue="2026-06-01" />
            </div>
            <div className="col-md-4">
              <label className="form-label">Date de fin</label>
              <input type="date" className="form-control" defaultValue="2026-06-16" />
            </div>
          </div>
          <div className="btn-list">
            <button className="btn btn-primary"><IconDownload size={16} className="me-1" />Télécharger PDF</button>
            <button className="btn btn-outline-primary"><IconFileText size={16} className="me-1" />Exporter Excel</button>
            <button className="btn btn-outline-primary"><IconPrinter size={16} className="me-1" />Imprimer</button>
          </div>
        </div>
      </div>
    </>
  );
}

// Recherche Proximité
function RechercheProximite() {
  const [recherche, setRecherche] = useState({ medicament: '', rayon: 5 });

  return (
    <div className="row row-cards">
      <div className="col-lg-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Rechercher</h3>
          </div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Médicament</label>
              <input type="text" className="form-control" placeholder="Nom du médicament..." value={recherche.medicament} onChange={(e) => setRecherche({...recherche, medicament: e.target.value})} />
            </div>
            <div className="mb-3">
              <label className="form-label">Rayon de recherche: {recherche.rayon} km</label>
              <input type="range" className="form-range" min="1" max="50" value={recherche.rayon} onChange={(e) => setRecherche({...recherche, rayon: e.target.value})} />
            </div>
            <button className="btn btn-primary w-100"><IconMapPin size={16} className="me-1" />Rechercher</button>
          </div>
        </div>
      </div>
      <div className="col-lg-8">
        <div className="card" style={{ height: '500px' }}>
          <div className="card-body d-flex align-items-center justify-content-center">
            <div className="empty">
              <div className="empty-icon"><IconMapPin size={48} /></div>
              <p className="empty-title">Carte interactive</p>
              <p className="empty-subtitle text-muted">La carte sera affichée ici avec les pharmacies à proximité</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Paramètres Management
function ParametresManagement({ user }) {
  return (
    <div className="row row-cards">
      <div className="col-lg-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Informations de la pharmacie</h3>
          </div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Nom de la pharmacie</label>
              <input type="text" className="form-control" defaultValue="Pharmacie Centrale Dakar" />
            </div>
            <div className="mb-3">
              <label className="form-label">Adresse</label>
              <input type="text" className="form-control" defaultValue="Avenue Bourguiba, Dakar" />
            </div>
            <div className="mb-3">
              <label className="form-label">Téléphone</label>
              <input type="tel" className="form-control" defaultValue="+221 33 123 45 67" />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" defaultValue={user?.utilisateur?.email} />
            </div>
            <button className="btn btn-primary">Enregistrer</button>
          </div>
        </div>
      </div>
      <div className="col-lg-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Mon profil</h3>
          </div>
          <div className="card-body">
            <div className="mb-3">
              <label className="form-label">Prénom</label>
              <input type="text" className="form-control" defaultValue={user?.utilisateur?.prenom} />
            </div>
            <div className="mb-3">
              <label className="form-label">Nom</label>
              <input type="text" className="form-control" defaultValue={user?.utilisateur?.nom} />
            </div>
            <div className="mb-3">
              <label className="form-label">Rôle</label>
              <input type="text" className="form-control" defaultValue={user?.utilisateur?.role} disabled />
            </div>
            <div className="mb-3">
              <label className="form-label">Nouveau mot de passe</label>
              <input type="password" className="form-control" placeholder="••••••••" />
            </div>
            <button className="btn btn-primary">Mettre à jour</button>
          </div>
        </div>
      </div>
    </div>
  );
}
