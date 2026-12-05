import api from '../api/axiosConfig.js';

export function getCaseLetters(inspectionId) {
	const config = inspectionId ? { params: { id_berita_acara: inspectionId } } : undefined;
	return api.get('/case-letters', config).then((response) => response.data);
}

export function createCaseLetter(letter) {
	return api.post('/case-letters', letter).then((response) => response.data);
}

export function updateCaseLetter(id, letter) {
	return api.put(`/case-letters/${encodeURIComponent(id)}`, letter)
		.then((response) => response.data);
}

export function deleteCaseLetter(id) {
	return api.delete(`/case-letters/${encodeURIComponent(id)}`);
}
