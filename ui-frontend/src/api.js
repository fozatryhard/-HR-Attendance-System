import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api', // Kết nối tới Backend cổng 5000 của bạn
});

export default api;