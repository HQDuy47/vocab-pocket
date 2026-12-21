// Hình giải phẫu cho trò "Giải phẫu". Tự vẽ, sơ đồ hoá (không đúng tỉ lệ thật).
// part: { t: thuật ngữ (khoá trong vocab, hoặc bỏ trống nếu chỉ để trang trí), d: path SVG,
//         w: có thì là xương vẽ bằng nét dày w, không có thì là hình tô; f: màu tô; k: 'dark' cho lỗ/hốc }
// layer.m = true: vẽ thêm bản đối xứng qua trục giữa (x = 130), dùng cho tay, chân, sườn.
// pin: { t, at: [x, y] điểm trên hình, side: 'L' | 'R', y: độ cao của số ở lề }
const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const many = (pts, r) => pts.map(([x, y]) => circ(x, y, r)).join('');
const ribs = Array.from({ length: 7 }, (_, i) => { const y = 112 + i * 8; return `M125 ${y}C104 ${y - 5} 94 ${y + 4} ${98 + i} ${y + 16 + i}`; }).join('');
const wave = (y0, x0, x1, amp) => { let d = `M${x0} ${y0}`; for (let x = x0; x < x1; x += 20) d += `Q${x + 5} ${y0 - amp} ${x + 10} ${y0}T${x + 20} ${y0}`; return d; };
const fat = Array.from({ length: 18 }, (_, k) => [52 + (k % 6) * 32 + (Math.floor(k / 6) % 2) * 14, 190 + Math.floor(k / 6) * 24]);

const skeleton = {
  id: 'xuong', name: 'Bộ xương', units: ['u3'], view: '0 0 260 470', rounds: 10,
  layers: [
    { m: true, parts: [{ t: 'scapula', d: 'M90 104L110 110L99 150Q92 128 90 104Z' }] },
    { m: true, parts: [{ t: 'costae', d: ribs, w: 2.6 }] },
    { parts: [
      { t: 'sternum', d: 'M127 106h6a2 2 0 0 1 2 2v48l-5 6-5-6v-48a2 2 0 0 1 2-2z' },
      { d: 'M126 84h8v4h-8zM126 89h8v4h-8zM126 94h8v4h-8zM126 99h8v4h-8zM125 164h10v5h-10zM125 171h10v5h-10zM125 178h10v5h-10zM125 185h10v5h-10zM125 192h10v5h-10z' },
      { d: 'M100 204C90 218 98 236 116 242L130 234L144 242C162 236 170 218 160 204Q130 216 100 204Z' },
    ] },
    { m: true, parts: [
      { t: 'clavicle', d: 'M130 104Q110 96 90 100', w: 5 },
      { t: 'humerus', d: 'M88 106L78 180', w: 7 },
      { t: 'radius', d: 'M76 185L66 240', w: 4 },
      { t: 'ulna', d: 'M82 185L80 240', w: 4 },
      { t: 'carpals', d: many([[68, 247], [74, 246], [80, 247], [71, 253], [77, 253]], 3) },
      { t: 'metacarpals', d: 'M64 258L60 276M69 258L67 279M74 258L74 280M79 258L81 278', w: 2.6 },
      { t: 'phalanges', d: 'M60 280L57 296M67 283L66 302M74 284L74 304M81 282L83 300M95 455L95 461M103 456L103 463M112 456L112 463M120 454L121 460', w: 2.2 },
      { t: 'femur', d: 'M114 238L106 328', w: 8 },
      { t: 'patella', d: 'M106 330a5 6 0 1 0 .01 0z' },
      { t: 'tibia', d: 'M110 346L112 420', w: 6 },
      { t: 'fibula', d: 'M100 348L101 418', w: 3 },
      { t: 'tarsals', d: many([[104, 426], [110, 425], [116, 427], [107, 432], [113, 432]], 3) },
      { t: 'metatarsals', d: 'M98 437L95 451M104 438L103 452M111 438L112 452M118 437L120 450', w: 2.4 },
    ] },
    { parts: [
      { t: 'crani/o', d: 'M130 11C146 11 155 24 155 40C155 52 150 58 144 60L116 60C110 58 105 52 105 40C105 24 114 11 130 11Z' },
      { k: 'dark', d: `${circ(120, 39, 5.5)}${circ(140, 39, 5.5)}M130 45L126 53H134Z` },
      { t: 'mandible', d: 'M112 58Q113 78 130 82Q147 78 148 58L142 62Q140 72 130 74Q120 72 118 62Z' },
      { t: 'maxilla', d: 'M117 55Q130 59 143 55L141 64Q130 67 119 64Z' },
    ] },
    { m: true, parts: [{ t: 'zygomatic bone', d: 'M105 47Q111 43 117 49Q111 54 106 52Z' }] },
  ],
  pins: [
    { t: 'crani/o', at: [112, 26], side: 'L', y: 24 },
    { t: 'zygomatic bone', at: [109, 49], side: 'L', y: 66 },
    { t: 'clavicle', at: [100, 99], side: 'L', y: 108 },
    { t: 'scapula', at: [96, 126], side: 'L', y: 150 },
    { t: 'humerus', at: [83, 145], side: 'L', y: 192 },
    { t: 'radius', at: [70, 218], side: 'L', y: 234 },
    { t: 'carpals', at: [71, 250], side: 'L', y: 276 },
    { t: 'phalanges', at: [64, 292], side: 'L', y: 318 },
    { t: 'femur', at: [110, 290], side: 'L', y: 360 },
    { t: 'tibia', at: [111, 390], side: 'L', y: 402 },
    { t: 'maxilla', at: [140, 60], side: 'R', y: 30 },
    { t: 'mandible', at: [146, 70], side: 'R', y: 72 },
    { t: 'sternum', at: [133, 132], side: 'R', y: 114 },
    { t: 'costae', at: [158, 140], side: 'R', y: 156 },
    { t: 'ulna', at: [179, 215], side: 'R', y: 198 },
    { t: 'metacarpals', at: [186, 266], side: 'R', y: 240 },
    { t: 'patella', at: [154, 336], side: 'R', y: 282 },
    { t: 'fibula', at: [159, 385], side: 'R', y: 324 },
    { t: 'tarsals', at: [150, 428], side: 'R', y: 366 },
    { t: 'metatarsals', at: [150, 444], side: 'R', y: 408 },
  ],
};

const skin = {
  id: 'da', name: 'Mặt cắt da', units: ['u2'], view: '0 0 260 270', rounds: 9,
  layers: [{ parts: [
    { t: 'hypodermis', d: 'M40 170H220V258H40Z', f: '#f5e4b3' },
    { d: many(fat, 11), f: '#fbefcb' },
    { t: 'epidermis', d: 'M40 40H220V74H40Z', f: '#e8a58e' },
    { t: 'dermis', d: `${wave(66, 40, 220, 9)}V170H40Z`, f: '#f6d2c4' },
    { t: 'kerat/o', d: 'M40 40H220V46H40Z', f: '#c9876a' },
    { d: 'M40 160C90 152 140 170 220 160', w: 2.4, f: '#d26a6a' },
    { d: 'M40 166C100 174 160 160 220 168', w: 2.4, f: '#6a8ad2' },
    { t: 'hair follicle', d: 'M84 46L86 180Q86 196 96 196Q106 196 106 180L97 46Z', f: '#efbfa5' },
    { t: 'sebaceous gland', d: 'M95 90Q109 78 116 93Q122 108 107 111Q98 113 95 104Z', f: '#f1dd94' },
    { t: 'trich/o, pil/o', d: 'M95 188L91 46L84 8', w: 2.6, f: '#4a3326' },
    { t: 'sudoriferous gland', d: 'M168 40C174 80 162 120 170 158C182 160 184 172 172 176C160 180 162 192 174 194C186 196 188 184 180 180', w: 3, f: '#7fa8d8' },
    { t: 'melanocyte', d: 'M150 66l2-6 2 6 6-2-4 5 5 4-6 0 1 6-4-4-4 4 1-6-6 0 5-4-4-5z', f: '#5b3c2e' },
  ] }],
  pins: [
    { t: 'trich/o, pil/o', at: [86, 22], side: 'L', y: 18 },
    { t: 'kerat/o', at: [52, 43], side: 'L', y: 56 },
    { t: 'epidermis', at: [56, 58], side: 'L', y: 94 },
    { t: 'dermis', at: [58, 122], side: 'L', y: 132 },
    { t: 'hair follicle', at: [92, 150], side: 'L', y: 170 },
    { t: 'hypodermis', at: [60, 222], side: 'L', y: 222 },
    { t: 'melanocyte', at: [158, 69], side: 'R', y: 40 },
    { t: 'sebaceous gland', at: [110, 98], side: 'R', y: 100 },
    { t: 'sudoriferous gland', at: [178, 184], side: 'R', y: 190 },
  ],
};

export const DIAGRAMS = [skeleton, skin];
