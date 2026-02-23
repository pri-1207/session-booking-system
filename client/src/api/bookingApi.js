import API from './axios';

export const createBooking = async (data) => (await API.post('/bookings', data)).data;
export const getMyBookings = async () => (await API.get('/bookings/my')).data;
export const getExpertBookings = async () => (await API.get('/bookings/expert')).data;
export const updateBookingStatus = async (id, status) => (await API.patch(`/bookings/${id}/status`, { status })).data;
