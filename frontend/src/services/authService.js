import api, { getCsrfCookie } from '../api/axiosConfig.js';

export async function login(credentials) {
	await getCsrfCookie();
	const response = await api.post('/login', credentials);
	return response.data;
}

export async function register(userData) {
	await getCsrfCookie();
	const response = await api.post('/register', userData);
	return response.data;
}

export async function getCurrentUser() {
	const response = await api.get('/user');
	return response.data;
}

export async function logout() {
	await getCsrfCookie();
	const response = await api.post('/logout');
	return response.data;
}

export async function changePassword(passwordData) {
	await getCsrfCookie();
	const response = await api.post('/change-password', passwordData);
	return response.data;
}