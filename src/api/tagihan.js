import axiosClient from './axiosClient';

const tagihanApi = {
  getAll() {
    return axiosClient.get('/tagihans');
  },

  getById(id) {
    return axiosClient.get(`/tagihans/${id}`);
  },

  create(tagihanData) {
    return axiosClient.post('/tagihans', tagihanData);
  },

  uploadPayment(id, formData) {
    return axiosClient.post(`/tagihans/${id}/pay`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  updateStatus(id, status) {
    return axiosClient.put(`/tagihans/${id}/status`, { status });
  },
};

export default tagihanApi;
