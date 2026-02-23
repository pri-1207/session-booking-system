import API from './axios';

export const getExperts = async (params = {}) => (await API.get('/experts', { params })).data;
export const getExpertById = async (id) => (await API.get(`/experts/${id}`)).data;
export const getMyExpertProfile = async () => (await API.get('/experts/me')).data;
export const updateMyProfile = async (data) => (await API.put('/experts/me/profile', data)).data;
export const updateSlots = async (data) => (await API.put('/experts/me/slots', data)).data;
