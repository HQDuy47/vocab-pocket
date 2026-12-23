// Quyền thật nằm ở database (supabase/admin.sql); kiểm tra ở đây chỉ để hiện đúng màn hình.
import { api } from '../../shared/api.js';
import { useAccountStore } from '../../shared/account.js';

async function call(method, url, data, extra) {
  const headers = { ...await useAccountStore().authHeaders(), ...extra };
  return (await api.request({ method, url, data, headers })).data;
}

let last = {};
export function checkAdmin(email) {
  if (last.email !== email) {
    const mine = last = { email, ok: call('get', '/rpc/is_admin').then(ok => ok === true) };
    mine.ok.catch(() => { if (last === mine) last = {}; }); // lỗi mạng thì lần sau hỏi lại
  }
  return last.ok;
}

// shortcut: Supabase trả tối đa 1000 dòng, thêm phân trang khi có hơn 1000 tài khoản
export const listUsers = () => call('get', '/rpc/admin_users');
export const setLocked = (uid, locked) => call('post', '/rpc/admin_set_locked', { uid, locked });
export const deleteUser = uid => call('post', '/rpc/admin_delete_user', { uid });

export const setPassword = (uid, password) => call('post', '/rpc/admin_set_password', { uid, password });
export const setAdmin = (uid, make) => call('post', '/rpc/admin_set_admin', { uid, make });

const one = (table, id) => `/${table}?id=eq.${encodeURIComponent(id)}`;
// RLS chặn thì vẫn có thể trả mã 200 với 0 dòng, nên phải đếm dòng trả về
const wrote = rows => { if (rows?.length !== 1) throw new Error('nothing was written'); };
const back = { Prefer: 'return=representation' };
const upsert = async (table, row) => wrote(await call('post', `/${table}?on_conflict=id`, row, { Prefer: 'resolution=merge-duplicates,return=representation' }));

export const getUnit = async id => (await call('get', one('units', id)))[0];
export const listDrafts = async () => (await call('get', '/unit_drafts?select=data')).map(d => d.data);
export const getDraft = async id => (await call('get', one('unit_drafts', id)))[0]?.data;
// shortcut: hai admin sửa cùng một bài thì người lưu sau thắng, thêm cột updated_at khi có nhiều người soạn
export const saveDraft = unit => upsert('unit_drafts', { id: unit.id, data: unit });
export const deleteDraft = id => call('delete', one('unit_drafts', id));
export async function publishUnit(unit) { await upsert('units', unit); await deleteDraft(unit.id); }
export async function deleteUnit(id) { wrote(await call('delete', one('units', id), undefined, back)); await deleteDraft(id); }

export const listTests = () => call('get', '/tests?select=*&order=position');
export const getTest = async id => (await call('get', one('tests', id)))[0];
export const saveTest = test => upsert('tests', test);
export const deleteTest = async id => wrote(await call('delete', one('tests', id), undefined, back));
