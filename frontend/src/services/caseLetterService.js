import api from '../api/axiosConfig.js';

export function getCaseLetters(reportId) {
	const config = reportId ? { params: { id_laporan: reportId } } : undefined;
	return api.get('/case-letters', config).then((response) => response.data.surat);
}

export function createCaseLetter(letter) {
	return api.post('/case-letters', letter).then((response) => response.data.surat);
}

export function updateCaseLetter(id, letter) {
	return api.put(`/case-letters/${encodeURIComponent(id)}`, letter)
		.then((response) => response.data.surat);
}

export function deleteCaseLetter(id) {
	return api.delete(`/case-letters/${encodeURIComponent(id)}`);
}
