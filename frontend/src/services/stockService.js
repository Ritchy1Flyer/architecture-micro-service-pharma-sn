import axios from 'axios';
import API_BASE_URL from '../config/api';
import authService from './authService';

const API_URL = `${API_BASE_URL}/stock`;

class StockService {
  getAll() {
    return axios.get(API_URL, {
      headers: authService.getAuthHeader()
    });
  }

  update(medicamentId, data) {
    return axios.put(`${API_URL}/${medicamentId}`, data, {
      headers: authService.getAuthHeader()
    });
  }
}

export default new StockService();
