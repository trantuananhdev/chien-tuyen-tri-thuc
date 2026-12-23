// Đường đi giữa các màn: nút ‹ và nút Back của điện thoại luôn về đúng màn người chơi vừa đứng trước đó.
// Phần này chỉ là danh sách màn, không đụng tới trang, nên kiem-tra.mjs thử được. Gắn vào nút bấm và lịch sử trình duyệt: xem main.js.
//
// Mỗi màn: { id, nhan (tên trên nút quay lại), ngan (tên ngắn cho điện thoại), mo (mở lại màn đó), goc, phu, tam }
//   goc: Trang chính, tới đây là hết đường lùi
//   phu: màn ghé qua để xem hoặc nâng cấp (Kỹ năng, Thể lệ, Mục lục, Bảng xếp hạng, Hồ sơ)
//   tam: màn kết quả. Ghé màn phụ rồi lùi thì vẫn về được kết quả, còn đi tiếp sang việc khác thì bỏ
export function taoDuong() {
  let ds = [];
  return {
    ds: () => ds, nay: () => ds.at(-1), truoc: () => ds.at(-2), xoa: () => { ds = []; },
    vao(m) {
      const nay = ds.at(-1); if (nay?.id === m.id) { Object.assign(nay, m); return; }   // vẽ lại chính màn đang đứng
      const daQua = ds.some(x => x.id === m.id);
      ds = m.goc ? [] : ds.filter(x => x.id !== m.id && (!x.tam || (m.phu && !daQua)));   // màn đã ghé rồi thì chuyển lên cuối, không để đi vòng tròn
      ds.push({ ...m });
    },
    // bỏ màn đang đứng và trả về màn trước đó; người gọi mở lại nó, lúc đó nó tự vào danh sách
    lui() { if (ds.length < 2) return null; const t = ds.at(-2); ds = ds.slice(0, -2); return t; },
  };
}
