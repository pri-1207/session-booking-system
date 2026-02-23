import API from './axios';

export const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    return res.data;
};

export const register = async (data) => {
    const res = await API.post('/auth/register', data);
    return res.data;
};
