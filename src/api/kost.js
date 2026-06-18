import axiosClient from './axiosClient';

const kostApi = {
  getAll() {
    return axiosClient.get('/kosts');
  },

  getById(id) {
    return axiosClient.get(`/kosts/${id}`);
  },

  create(formData) {
    return axiosClient.post('/kosts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Note: Standard PUT requests in Laravel don't support multipart/form-data file uploads directly.
  // We configured our route to handle updates via POST /kosts/{id} to bypass this PHP limitation.
  update(id, formData) {
    return axiosClient.post(`/kosts/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  delete(id) {
    return axiosClient.delete(`/kosts/${id}`);
  },
};

export default kostApi;
