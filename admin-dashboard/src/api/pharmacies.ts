import apiClient from './client';
import { Pharmacie } from '../types';

export const pharmaciesApi = {
  getAll: async (): Promise<Pharmacie[]> => {
    const response = await apiClient.get('/referentiels/pharmacies');
    return response.data.data || response.data;
  },

  getById: async (id: number): Promise<Pharmacie> => {
    const response = await apiClient.get(`/referentiels/pharmacies/${id}`);
    return response.data;
  },

  create: async (data: Partial<Pharmacie>): Promise<Pharmacie> => {
    const response = await apiClient.post('/referentiels/pharmacies', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Pharmacie>): Promise<Pharmacie> => {
    const response = await apiClient.put(`/referentiels/pharmacies/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/referentiels/pharmacies/${id}`);
  },

  proximite: async (lat: number, lng: number, rayon: number = 10) => {
    const response = await apiClient.get('/referentiels/pharmacies/proximite', {
      params: { lat, lng, rayon },
    });
    return response.data;
  },
};
