// Đăng nhập (Supabase Auth) và đồng bộ tiến độ với bảng progress. Không đăng nhập thì app vẫn chạy như cũ.
import { ref } from 'vue';
import { defineStore } from 'pinia';
import { GoTrueClient } from '@supabase/auth-js';
import { api, authUrl, apiKey } from './api.js';
import { same } from './merge.js';
import { useProgressStore } from './store.js';

const AUTH_KEY = 'medeng.auth';

export const useAccountStore = defineStore('account', () => {
  const progress = useProgressStore();
  // router dùng hash (#/hoc), nên không để thư viện đọc hash của URL
  const auth = new GoTrueClient({ url: authUrl, headers: { apikey: apiKey }, storageKey: AUTH_KEY, detectSessionInUrl: false });
  const email = ref(null), status = ref('idle'); // idle | syncing | synced | error
  let uid = null, timer, running = null, again = false;

  auth.onAuthStateChange((event, session) => {
    email.value = session?.user.email ?? null;
    const id = session?.user.id ?? null;
    if (id === uid && event !== 'INITIAL_SESSION') return;
    uid = id;
    // mất mạng lúc mở app cũng cho session rỗng: chỉ rời tài khoản khi phiên đã thật sự bị xóa
    if (id || !localStorage.getItem(AUTH_KEY)) progress.switchUser(id);
    if (!id) status.value = 'idle';
    setTimeout(sync); // gọi thẳng hàm auth trong callback này sẽ bị treo
  });

  async function authHeaders(id = uid) {
    const { data: { session } } = await auth.getSession();
    if (!session || session.user.id !== id) throw new Error('no session');
    return { Authorization: `Bearer ${session.access_token}` };
  }
  async function pullMergePush() {
    const id = uid;
    status.value = 'syncing';
    try {
      const headers = await authHeaders(id);
      const { data: rows } = await api.get('/progress?select=data', { headers });
      if (!Array.isArray(rows)) throw new Error('progress: expected an array');
      if (uid !== id) return;
      const merged = progress.absorb(rows[0]?.data);
      if (!same(merged, rows[0]?.data)) await api.post('/progress?on_conflict=user_id', { user_id: id, data: merged }, { headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' } });
      if (uid === id) status.value = 'synced';
    } catch (e) {
      console.warn('sync', e.message);
      if (uid === id) status.value = 'error';
    }
  }
  async function sync() {
    clearTimeout(timer);
    if (!uid) return;
    if (running) { again = true; return running; }
    running = pullMergePush();
    await running;
    running = null;
    if (again) { again = false; schedule(); }
  }
  const schedule = () => { clearTimeout(timer); timer = setTimeout(sync, 2000); };

  progress.$subscribe(() => { if (uid) schedule(); }, { detached: true });
  globalThis.addEventListener?.('online', sync);
  globalThis.document?.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });

  const signIn = (email, password) => auth.signInWithPassword({ email, password });
  const signUp = (email, password) => auth.signUp({ email, password });
  const changePassword = password => auth.updateUser({ password });
  async function signOut() {
    await sync(); // lỗi mạng cũng không mất: bản trên máy được giữ theo tài khoản, lần đăng nhập sau sẽ gộp lại
    return auth.signOut({ scope: 'local' });
  }
  return { email, status, sync, authHeaders, signIn, signUp, changePassword, signOut };
});
