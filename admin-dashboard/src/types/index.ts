export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: 'admin' | 'pharmacien';
  pharmacie_id?: number;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  utilisateur: User;
}

export interface Pharmacie {
  id: number;
  nom: string;
  adresse: string;
  ville: string;
  telephone: string;
  email: string;
  latitude: number;
  longitude: number;
  horaires?: string;
  actif: boolean;
  created_at: string;
  updated_at: string;
}

export interface Medicament {
  id: number;
  dci: string;
  nom_commercial?: string;
  dosage: string;
  forme: string;
  categorie: string;
  code_cip?: string;
  description?: string;
  actif: boolean;
  created_at: string;
  updated_at: string;
}

export interface Stock {
  id: number;
  medicament_id: number;
  pharmacie_id: number;
  quantite: number;
  prix_unitaire: number;
  seuil_alerte: number;
  updated_at: string;
  medicament?: Medicament;
  pharmacie?: Pharmacie;
}

export interface RechercheResult {
  pharmacie: Pharmacie;
  medicament: Medicament;
  quantite: number;
  distance: number;
  prix_unitaire: number;
}

export interface KpiData {
  totalPharmacies: number;
  totalMedicaments: number;
  rupturesStock: number;
  recherchesJour: number;
}
