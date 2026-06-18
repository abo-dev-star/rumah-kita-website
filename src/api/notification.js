import axiosClient from './axiosClient';

const notificationApi = {
  getAll() {
    return axiosClient.get('/notifications');
  },

  markAsRead(id) {
    return axiosClient.put(`/notifications/${id}/read`);
  },

  sendManual(notificationData) {
    return axiosClient.post('/notifications/send', notificationData);
  },
};

export default notificationApi;
