import axiosClient from './axiosClient';

const kamarApi = {
  getAll(params) {
    return axiosClient.get('/kamars', { params });
  },

  getAvailable(params) {
    return axiosClient.get('/kamars/available', { params });
  },

  getById(id) {
    return axiosClient.get(`/kamars/${id}`);
  },

  create(formData) {
    return axiosClient.post('/kamars', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  update(id, formData) {
    return axiosClient.post(`/kamars/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  delete(id) {
    return axiosClient.delete(`/kamars/${id}`);
  },
};

export default kamarApi;
