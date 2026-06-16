import axios from 'axios';
import API_BASE_URL from '../config/api';
import authService from './authService';

const API_URL = `${API_BASE_URL}/stock`;

class StockService {
  getAll() {
    return axios.get(`${API_URL}/stock`, {
      headers: authService.getAuthHeader()
    }).catch(error => {
      console.warn('Utilisation données de fallback stock:', error.message);
      // Données de démonstration
      return {
        data: [
          { id: 1, medicament_id: 1, quantite: 50, prix_unitaire: 2500, pharmacie_id: 1 },
          { id: 2, medicament_id: 2, quantite: 8, prix_unitaire: 3000, pharmacie_id: 1 },
          { id: 3, medicament_id: 3, quantite: 0, prix_unitaire: 5000, pharmacie_id: 1 },
          { id: 4, medicament_id: 4, quantite: 25, prix_unitaire: 4500, pharmacie_id: 1 },
          { id: 5, medicament_id: 5, quantite: 5, prix_unitaire: 2000, pharmacie_id: 1 },
        ]
      };
    });
  }

  update(medicamentId, data) {
    return axios.put(`${API_URL}/stock/${medicamentId}`, data, {
      headers: authService.getAuthHeader()
    });
  }
}

export default new StockService();
