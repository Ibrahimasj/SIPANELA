import api from '../api/axiosConfig.js';

export function login(credentials) {
	return api.post('/login', credentials).then((response) => response.data);
}

export function register(userData) {
	return api.post('/register', userData).then((response) => response.data);
}