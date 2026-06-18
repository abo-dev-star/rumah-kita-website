import axiosClient from './axiosClient';

const authApi = {
  register(data) {
    return axiosClient.post('/register', data);
  },

  login(credentials) {
    return axiosClient.post('/login', credentials).then((response) => {
      if (response.success && response.data?.access_token) {
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response;
    });
  },

  logout() {
    return axiosClient.post('/logout').finally(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    });
  },

  me() {
    return axiosClient.get('/me');
  },
};

export default authApi;
