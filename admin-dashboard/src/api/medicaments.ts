import apiClient from './client';
import { Medicament } from '../types';

export const medicamentsApi = {
  getAll: async (): Promise<Medicament[]> => {
    const response = await apiClient.get('/referentiels/medicaments');
    return response.data.data || response.data;
  },

  getById: async (id: number): Promise<Medicament> => {
    const response = await apiClient.get(`/referentiels/medicaments/${id}`);
    return response.data;
  },

  create: async (data: Partial<Medicament>): Promise<Medicament> => {
    const response = await apiClient.post('/referentiels/medicaments', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Medicament>): Promise<Medicament> => {
    const response = await apiClient.put(`/referentiels/medicaments/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/referentiels/medicaments/${id}`);
  },

  search: async (query: string) => {
    const response = await apiClient.get('/referentiels/medicaments/recherche', {
      params: { q: query },
    });
    return response.data;
  },
};
