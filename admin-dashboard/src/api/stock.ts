import apiClient from './client';
import { Stock } from '../types';

export const stockApi = {
  getAll: async (): Promise<Stock[]> => {
    const response = await apiClient.get('/stock/stock');
    return response.data.data || response.data;
  },

  update: async (medicamentId: number, data: { quantite: number; prix_unitaire: number }): Promise<Stock> => {
    const response = await apiClient.put(`/stock/stock/${medicamentId}`, data);
    return response.data;
  },

  create: async (data: Partial<Stock>): Promise<Stock> => {
    const response = await apiClient.post('/stock/stock', data);
    return response.data;
  },
};
