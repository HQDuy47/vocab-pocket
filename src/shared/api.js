// HTTP client dùng chung. Mỗi feature tự khai báo endpoint trong features/<tên>/api.js và import `api` từ đây.
import axios from 'axios';

export const api = axios.create({
  // không đặt VITE_API_URL thì dùng mock API (vite.config.js); biến VITE_* lộ ra trình duyệt, đừng để secret
  baseURL: import.meta.env.VITE_API_URL || './api',
  timeout: 10000,
});
