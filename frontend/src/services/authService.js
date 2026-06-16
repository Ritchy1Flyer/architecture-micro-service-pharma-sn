import axios from 'axios';
import API_BASE_URL from '../config/api';

const API_URL = `${API_BASE_URL}/auth`;

class AuthService {
  login(email, password) {
    return axios
      .post(`${API_URL}/login`, { email, password })
      .then((response) => {
        if (response.data.access_token) {
          localStorage.setItem('user', JSON.stringify(response.data));
        }
        return response.data;
      });
  }

  logout() {
    localStorage.removeItem('user');
  }

  register(userData) {
    return axios.post(`${API_URL}/register`, {
      ...userData,
      password_confirmation: userData.password
    });
  }

  getCurrentUser() {
    return JSON.parse(localStorage.getItem('user'));
  }

  getAuthHeader() {
    const user = this.getCurrentUser();
    if (user && user.access_token) {
      return { Authorization: 'Bearer ' + user.access_token };
    }
    return {};
  }
}

export default new AuthService();
