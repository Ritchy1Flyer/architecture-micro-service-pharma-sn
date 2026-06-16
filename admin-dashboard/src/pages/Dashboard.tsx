import { useEffect, useState } from 'react';
import { IconBuildingStore, IconPill, IconAlertCircle, IconSearch } from '@tabler/icons-react';
import { KpiCard } from '../components/ui/KpiCard';
import { mockKpis, mockRecherchesTrend, mockTopMedicaments, mockStockRepartition } from '../mock/mockData';
import { pharmaciesApi } from '../api/pharmacies';
import { medicamentsApi } from '../api/medicaments';
import { stockApi } from '../api/stock';

const useMock = import.meta.env.VITE_USE_MOCK === 'true';

export const DashboardPage = () => {
  const [kpis, setKpis] = useState(mockKpis);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (useMock) {
        setLoading(false);
        return;
      }

      try {
        const [pharmacies, medicaments, stocks] = await Promise.all([
          pharmaciesApi.getAll().catch(() => []),
          medicamentsApi.getAll().catch(() => []),
          stockApi.getAll().catch(() => []),
        ]);

        setKpis({
          totalPharmacies: pharmacies.length,
          totalMedicaments: medicaments.length,
          rupturesStock: stocks.filter((s: any) => s.quantite === 0).length,
          recherchesJour: mockKpis.recherchesJour,
        });
      } catch (error) {
        console.error('Erreur chargement données', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <div className="mt-2">Chargement...</div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header d-print-none mb-3">
        <div className="row align-items-center">
          <div className="col">
            <div className="page-pretitle">Vue d'ensemble</div>
            <h2 className="page-title">Tableau de bord</h2>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="row row-cards mb-3">
        <div className="col-sm-6 col-lg-3">
          <KpiCard
            title="Pharmacies"
            value={kpis.totalPharmacies}
            icon={IconBuildingStore}
            color="primary"
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <KpiCard
            title="Médicaments"
            value={kpis.totalMedicaments}
            icon={IconPill}
            color="success"
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <KpiCard
            title="Ruptures de stock"
            value={kpis.rupturesStock}
            icon={IconAlertCircle}
            color="danger"
          />
        </div>
        <div className="col-sm-6 col-lg-3">
          <KpiCard
            title="Recherches (aujourd'hui)"
            value={kpis.recherchesJour}
            icon={IconSearch}
            trend="+12%"
            trendUp={true}
            color="info"
          />
        </div>
      </div>

      {/* Graphiques - Placeholders */}
      <div className="row row-cards">
        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Évolution des recherches (30 jours)</h3>
            </div>
            <div className="card-body">
              <div className="text-center py-5 text-muted">
                <IconSearch size={48} className="mb-2 opacity-50" />
                <div>Graphique ApexCharts à venir</div>
                <div className="small">Données : {mockRecherchesTrend.length} jours</div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Top 10 médicaments</h3>
            </div>
            <div className="card-body">
              <div className="text-center py-5 text-muted">
                <IconPill size={48} className="mb-2 opacity-50" />
                <div>Graphique en barres à venir</div>
                <div className="small">Données : {mockTopMedicaments.length} médicaments</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row row-cards mt-3">
        <div className="col-lg-4">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Répartition des stocks</h3>
            </div>
            <div className="card-body">
              <div className="text-center py-5 text-muted">
                <IconAlertCircle size={48} className="mb-2 opacity-50" />
                <div>Graphique donut à venir</div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Dernières alertes de rupture</h3>
            </div>
            <div className="list-group list-group-flush">
              <div className="list-group-item">
                <div className="row align-items-center">
                  <div className="col-auto">
                    <span className="badge bg-danger"></span>
                  </div>
                  <div className="col">
                    <div>Amoxicilline - Pharmacie Centrale</div>
                    <small className="text-muted">Rupture de stock depuis 2 jours</small>
                  </div>
                  <div className="col-auto">
                    <button className="btn btn-sm btn-primary">Réapprovisionner</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
