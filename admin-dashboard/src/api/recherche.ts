import apiClient from './client';
import { RechercheResult } from '../types';

export const rechercheApi = {
  search: async (params: {
    medicament_id?: number;
    lat: number;
    lng: number;
    rayon?: number;
  }): Promise<RechercheResult[]> => {
    const response = await apiClient.get('/recherche', { params });
    return response.data;
  },
};
