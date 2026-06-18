import axiosClient from './axiosClient';

const bookingApi = {
  getAll() {
    return axiosClient.get('/bookings');
  },

  getById(id) {
    return axiosClient.get(`/bookings/${id}`);
  },

  create(bookingData) {
    return axiosClient.post('/bookings', bookingData);
  },

  uploadPayment(id, formData) {
    return axiosClient.post(`/bookings/${id}/pay`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  updateStatus(id, status) {
    return axiosClient.put(`/bookings/${id}/status`, { status });
  },
};

export default bookingApi;
