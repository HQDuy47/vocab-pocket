// Người dùng mới (chưa học, chưa đăng nhập trên trình duyệt này) sẽ thấy phần giới thiệu và màn đăng nhập trước.
const KEY = 'medeng.welcomed';
let welcomed;
try { welcomed = [KEY, 'medeng.v1', 'medeng.uid'].some(k => localStorage.getItem(k)); } catch (e) { welcomed = true; }
// ghi lại ngay: đăng xuất sẽ xóa hai key kia, nhưng người học cũ không phải người mới
if (welcomed) setWelcomed();

export const isWelcomed = () => welcomed;
export function setWelcomed() {
  welcomed = true;
  try { localStorage.setItem(KEY, '1'); } catch (e) {}
}
