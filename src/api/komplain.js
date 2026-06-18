import axiosClient from './axiosClient';

const komplainApi = {
  getAll() {
    return axiosClient.get('/komplains');
  },

  getById(id) {
    return axiosClient.get(`/komplains/${id}`);
  },

  create(formData) {
    return axiosClient.post('/komplains', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  updateStatus(id, status) {
    return axiosClient.put(`/komplains/${id}/status`, { status });
  },
};

export default komplainApi;
