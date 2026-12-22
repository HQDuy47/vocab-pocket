// HTTP client dùng chung, gọi REST API của Supabase. Mỗi feature tự khai báo endpoint trong features/<tên>/api.js và import `api` từ đây.
import axios from 'axios';

// Biến VITE_* lộ ra trình duyệt: chỉ dùng publishable key, không bao giờ dùng secret key.
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env;
export const authUrl = `${url}/auth/v1`, apiKey = key;
export const api = axios.create({ baseURL: `${url}/rest/v1`, headers: { apikey: key }, timeout: 10000 });
