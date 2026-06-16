import axios from 'axios';
import API_BASE_URL from '../config/api';
import authService from './authService';

const API_URL = `${API_BASE_URL}/referentiels`;

class ReferentielsService {
  getMedicaments() {
    return axios.get(`${API_URL}/medicaments`);
  }

  getPharmacies(lat, lng, rayon = 10) {
    return axios.get(`${API_URL}/pharmacies`, {
      params: { lat, lng, rayon },
      headers: authService.getAuthHeader()
    });
  }

  searchPharmaciesProximite(lat, lng, rayon) {
    return axios.get(`${API_URL}/pharmacies/proximite`, {
      params: { lat, lng, rayon },
      headers: authService.getAuthHeader()
    });
  }
}

export default new ReferentielsService();
