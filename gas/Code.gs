/**
 * H\u01af\u1edcNG \u0110\u1ed6 PMS \u2013 b\u1ea3n Google Apps Script
 * Qu\u1ea3n l\u00fd FLC S\u1ea7m S\u01a1n, Homestay H\u01b0\u1eddng \u0110\u1ed7, Kh\u00e1ch s\u1ea1n H\u01b0\u1eddng \u0110\u1ed7 tr\u00ean Google Sheets.
 *
 * C\u00e0i \u0111\u1eb7t l\u1ea7n \u0111\u1ea7u: ch\u1ecdn h\u00e0m "caiDatLanDau" \u1edf thanh c\u00f4ng c\u1ee5 r\u1ed3i b\u1ea5m Ch\u1ea1y (Run).
 * Sau \u0111\u00f3: Tri\u1ec3n khai (Deploy) \u2192 T\u00f9y ch\u1ecdn tri\u1ec3n khai m\u1edbi \u2192 \u1ee8ng d\u1ee5ng web,
 *   Th\u1ef1c thi v\u1edbi t\u01b0 c\u00e1ch: T\u00f4i; Ai c\u00f3 quy\u1ec1n truy c\u1eadp: B\u1ea5t k\u1ef3 ai.
 */

/* =====================================================================
 * 1. C\u1ea4U H\u00ccNH
 * ===================================================================== */
const TZ = 'Asia/Ho_Chi_Minh';
const SESSION_HOURS = 6;
const REMEMBER_DAYS = 30; // s\u1ed1 ng\u00e0y gi\u1eef \u0111\u0103ng nh\u1eadp khi ch\u1ecdn \u201cGhi nh\u1edb \u0111\u0103ng nh\u1eadp\u201d // gi\u1edbi h\u1ea1n c\u1ee7a CacheService l\u00e0 6 gi\u1edd; m\u1ed7i thao t\u00e1c s\u1ebd gia h\u1ea1n th\u00eam

// C\u01a1 c\u1ea5u c\u01a1 s\u1edf/c\u0103n/ph\u00f2ng d\u00f9ng khi c\u00e0i \u0111\u1eb7t l\u1ea7n \u0111\u1ea7u. Sau \u0111\u00f3 s\u1eeda tr\u1ef1c ti\u1ebfp trong c\u00e1c trang t\u00ednh "C\u01a1 s\u1edf", "C\u0103n", "Ph\u00f2ng".
const KHOI_TAO = [
  { id: 'flc', name: 'FLC S\u1ea7m S\u01a1n', kind: 'whole', description: 'Bi\u1ec7t th\u1ef1 7 ph\u00f2ng, ch\u1ec9 thu\u00ea nguy\u00ean c\u0103n', address: 'Qu\u1ea7n th\u1ec3 FLC S\u1ea7m S\u01a1n, Thanh H\u00f3a', color: '#0b6e75',
    units: [{ id: 'flc', name: 'Bi\u1ec7t th\u1ef1 FLC', priceWhole: 6000000, rooms: [1, 2, 3, 4, 5, 6, 7].map(n => ({ id: 'flc-' + n, name: 'P' + n, price: 0 })) }] },
  { id: 'hs', name: 'Homestay H\u01b0\u1eddng \u0110\u1ed7', kind: 'mixed', description: '3 c\u0103n \u00d7 3 ph\u00f2ng, thu\u00ea nguy\u00ean c\u0103n ho\u1eb7c ph\u00f2ng l\u1ebb', address: 'S\u1ea7m S\u01a1n, Thanh H\u00f3a', color: '#b56a12',
    units: ['A', 'B', 'C'].map(u => ({ id: 'hs-' + u, name: 'C\u0103n ' + u, priceWhole: 2400000, rooms: [1, 2, 3].map(n => ({ id: 'hs-' + u + n, name: u + n, price: 800000 })) })) },
  { id: 'ks', name: 'Kh\u00e1ch s\u1ea1n H\u01b0\u1eddng \u0110\u1ed7', kind: 'room', description: '72 ph\u00f2ng (9 t\u1ea7ng \u00d7 8 ph\u00f2ng), \u0111\u1eb7t theo ph\u00f2ng', address: 'S\u1ea7m S\u01a1n, Thanh H\u00f3a', color: '#3b4fa8',
    units: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(f => ({ id: 'ks-t' + f, name: 'T\u1ea7ng ' + f, priceWhole: 0, rooms: Array.from({ length: 8 }, (_, i) => ({ id: 'ks-' + (f * 100 + i + 1), name: String(f * 100 + i + 1), price: 500000 })) })) },
];

// M\u1ed7i b\u1ea3ng l\u00e0 m\u1ed9t trang t\u00ednh. C\u1ed9t \u0111\u01b0\u1ee3c nh\u1eadn theo ti\u00eau \u0111\u1ec1 d\u00f2ng 1, n\u00ean c\u00f3 th\u1ec3 \u0111\u1ed5i th\u1ee9 t\u1ef1 c\u1ed9t nh\u01b0ng kh\u00f4ng \u0111\u1ed5i t\u00ean ti\u00eau \u0111\u1ec1.
const SCHEMA = {
  properties: { sheet: 'C\u01a1 s\u1edf', cols: [['id', 'M\u00e3 c\u01a1 s\u1edf'], ['name', 'T\u00ean'], ['kind', 'Lo\u1ea1i thu\u00ea (whole/mixed/room)'], ['description', 'M\u00f4 t\u1ea3'], ['address', '\u0110\u1ecba ch\u1ec9'], ['color', 'M\u00e0u'], ['sort', 'Th\u1ee9 t\u1ef1'], ['active', 'Hi\u1ec7n (1/0)'], ['online', 'Cho \u0111\u1eb7t online (1/0)']] },
  units: { sheet: 'C\u0103n', cols: [['id', 'M\u00e3 c\u0103n'], ['property_id', 'M\u00e3 c\u01a1 s\u1edf'], ['name', 'T\u00ean c\u0103n/t\u1ea7ng'], ['price_whole', 'Gi\u00e1 nguy\u00ean c\u0103n/\u0111\u00eam'], ['sort', 'Th\u1ee9 t\u1ef1']] },
  rooms: { sheet: 'Ph\u00f2ng', cols: [['id', 'M\u00e3 ph\u00f2ng'], ['unit_id', 'M\u00e3 c\u0103n'], ['property_id', 'M\u00e3 c\u01a1 s\u1edf'], ['name', 'T\u00ean ph\u00f2ng'], ['price', 'Gi\u00e1 ph\u00f2ng/\u0111\u00eam'], ['hk_status', 'Bu\u1ed3ng (clean/dirty/cleaning/inspect/maint)'], ['active', '\u0110ang d\u00f9ng (1/0)'], ['sort', 'Th\u1ee9 t\u1ef1'], ['cap', 'S\u1ee9c ch\u1ee9a (ng\u01b0\u1eddi)'], ['flag', 'Kh\u00f4ng l\u00e0m phi\u1ec1n (dnd)']] },
  bookings: { sheet: '\u0110\u1eb7t ph\u00f2ng', cols: [['id', 'ID'], ['code', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng'], ['property_id', 'C\u01a1 s\u1edf'], ['mode', 'H\u00ecnh th\u1ee9c'], ['rooms', 'Ph\u00f2ng'], ['check_in', 'Nh\u1eadn ph\u00f2ng'], ['check_out', 'Tr\u1ea3 ph\u00f2ng'],
    ['guest_name', 'Kh\u00e1ch'], ['phone', '\u0110i\u1ec7n tho\u1ea1i'], ['email', 'Email'], ['id_no', 'CCCD/H\u1ed9 chi\u1ebfu'], ['nationality', 'Qu\u1ed1c t\u1ecbch'], ['adults', 'Ng\u01b0\u1eddi l\u1edbn'], ['children', 'Tr\u1ebb em'],
    ['source', 'Ngu\u1ed3n'], ['status', 'Tr\u1ea1ng th\u00e1i'], ['total', 'T\u1ed5ng ti\u1ec1n'], ['paid', '\u0110\u00e3 thu'], ['note', 'Ghi ch\u00fa'], ['ota_ref', 'M\u00e3 OTA'], ['ota_uid', 'OTA UID'], ['ical_feed_id', 'L\u1ecbch OTA'],
    ['created_by', 'Ng\u01b0\u1eddi t\u1ea1o'], ['created_at', 'T\u1ea1o l\u00fac'], ['updated_at', 'C\u1eadp nh\u1eadt l\u00fac'], ['req_qty', 'S\u1ed1 l\u01b0\u1ee3ng y\u00eau c\u1ea7u'], ['group_code', 'M\u00e3 nh\u00f3m'], ['hold_until', 'Gi\u1eef ph\u00f2ng \u0111\u1ebfn'], ['discount', 'Gi\u1ea3m gi\u00e1'], ['discount_note', 'L\u00fd do gi\u1ea3m gi\u00e1'], ['discount_by', 'Ng\u01b0\u1eddi duy\u1ec7t gi\u1ea3m'],
    ['cancel_fee', 'Ph\u00ed h\u1ee7y/No-show'], ['cancel_note', 'Ghi ch\u00fa h\u1ee7y'], ['commission', 'Hoa h\u1ed3ng OTA'], ['collect', 'B\u00ean thu ti\u1ec1n (hotel/ota)'], ['inv_company', 'H\u0110: T\u00ean \u0111\u01a1n v\u1ecb'], ['inv_tax', 'H\u0110: M\u00e3 s\u1ed1 thu\u1ebf'], ['inv_address', 'H\u0110: \u0110\u1ecba ch\u1ec9'], ['inv_email', 'H\u0110: Email nh\u1eadn']] },
  guests: { sheet: 'Kh\u00e1ch l\u01b0u tr\u00fa', cols: [['booking_id', 'ID \u0111\u1eb7t ph\u00f2ng'], ['name', 'H\u1ecd t\u00ean'], ['dob', 'Ng\u00e0y sinh'], ['gender', 'Gi\u1edbi t\u00ednh'], ['id_type', 'Lo\u1ea1i gi\u1ea5y t\u1edd'], ['id_no', 'S\u1ed1 gi\u1ea5y t\u1edd'], ['nationality', 'Qu\u1ed1c t\u1ecbch'], ['address', '\u0110\u1ecba ch\u1ec9 th\u01b0\u1eddng tr\u00fa'], ['phone', '\u0110i\u1ec7n tho\u1ea1i'],
    ['role', 'Vai tr\u00f2'], ['room_id', 'Ph\u00f2ng \u1edf'], ['purpose', 'L\u00fd do l\u01b0u tr\u00fa'], ['email', 'Email'], ['visa_type', 'Lo\u1ea1i th\u1ecb th\u1ef1c'], ['visa_no', 'S\u1ed1 th\u1ecb th\u1ef1c'], ['entry_date', 'Ng\u00e0y nh\u1eadp c\u1ea3nh'], ['entry_gate', 'C\u1eeda kh\u1ea9u nh\u1eadp c\u1ea3nh']] },
  payments: { sheet: 'Thu ti\u1ec1n', cols: [['booking_id', 'ID \u0111\u1eb7t ph\u00f2ng'], ['code', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng'], ['amount', 'S\u1ed1 ti\u1ec1n'], ['method', 'H\u00ecnh th\u1ee9c'], ['note', 'Ghi ch\u00fa'], ['created_by', 'Ng\u01b0\u1eddi thu'], ['created_at', 'Th\u1eddi gian'],
    ['id', 'ID phi\u1ebfu'], ['kind', 'Lo\u1ea1i (thu/hoan)'], ['status', 'Tr\u1ea1ng th\u00e1i (ok/cho-xac-minh/cho-duyet/huy)'], ['payer', 'Ng\u01b0\u1eddi n\u1ed9p/nh\u1eadn'], ['verified_by', 'Ng\u01b0\u1eddi x\u00e1c minh/duy\u1ec7t'], ['verified_at', 'L\u00fac x\u00e1c minh/duy\u1ec7t']] },
  users: { sheet: 'Nh\u00e2n vi\u00ean', cols: [['id', 'ID'], ['username', 'T\u00ean \u0111\u0103ng nh\u1eadp'], ['name', 'H\u1ecd t\u00ean'], ['role', 'Vai tr\u00f2 (admin/staff/housekeeping)'], ['pass_hash', 'M\u1eadt kh\u1ea9u (\u0111\u00e3 m\u00e3 h\u00f3a)'], ['active', '\u0110ang d\u00f9ng (1/0)'], ['created_at', 'T\u1ea1o l\u00fac']] },
  settings: { sheet: 'C\u00e0i \u0111\u1eb7t', cols: [['key', 'Kh\u00f3a'], ['value', 'Gi\u00e1 tr\u1ecb']] },
  feeds: { sheet: 'L\u1ecbch OTA', cols: [['id', 'ID'], ['target', 'C\u0103n/ph\u00f2ng'], ['source', 'K\u00eanh'], ['url', 'Link iCal'], ['last_sync', 'L\u1ea7n \u0111\u1ed3ng b\u1ed9'], ['last_status', 'K\u1ebft qu\u1ea3'], ['active', '\u0110ang d\u00f9ng (1/0)']] },
  services: { sheet: 'D\u1ecbch v\u1ee5', cols: [['id', 'ID'], ['group', 'Nh\u00f3m'], ['name', 'T\u00ean d\u1ecbch v\u1ee5'], ['unit', '\u0110\u01a1n v\u1ecb'], ['price', 'Gi\u00e1'], ['active', '\u0110ang b\u00e1n (1/0)'], ['sort', 'Th\u1ee9 t\u1ef1']] },
  usages: { sheet: 'D\u1ecbch v\u1ee5 \u0111\u00e3 d\u00f9ng', cols: [['id', 'ID'], ['booking_id', 'ID \u0111\u1eb7t ph\u00f2ng'], ['code', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng'], ['service_id', 'ID d\u1ecbch v\u1ee5'], ['group', 'Nh\u00f3m'], ['name', 'D\u1ecbch v\u1ee5'], ['unit', '\u0110\u01a1n v\u1ecb'], ['qty', 'S\u1ed1 l\u01b0\u1ee3ng'], ['price', '\u0110\u01a1n gi\u00e1'], ['amount', 'Th\u00e0nh ti\u1ec1n'], ['use_date', 'Ng\u00e0y d\u00f9ng'], ['note', 'Ghi ch\u00fa'], ['created_by', 'Ng\u01b0\u1eddi ghi'], ['created_at', 'Th\u1eddi gian']] },
  blocks: { sheet: 'Kh\u00f3a ph\u00f2ng', cols: [['id', 'ID'], ['room_id', 'M\u00e3 ph\u00f2ng'], ['from', 'T\u1eeb ng\u00e0y'], ['to', '\u0110\u1ebfn ng\u00e0y (kh\u00f4ng g\u1ed3m)'], ['reason', 'L\u00fd do'], ['created_by', 'Ng\u01b0\u1eddi kh\u00f3a'], ['created_at', 'Th\u1eddi gian']] },
  tickets: { sheet: 'Y\u00eau c\u1ea7u & s\u1ef1 c\u1ed1', cols: [['id', 'ID'], ['kind', 'Lo\u1ea1i'], ['property_id', 'C\u01a1 s\u1edf'], ['room_id', 'Ph\u00f2ng'], ['booking_id', 'ID \u0111\u1eb7t ph\u00f2ng'], ['code', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng'], ['title', 'N\u1ed9i dung'], ['detail', 'Chi ti\u1ebft'], ['priority', 'M\u1ee9c \u0111\u1ed9'],
    ['status', 'Tr\u1ea1ng th\u00e1i'], ['fee', 'Ph\u00ed/b\u1ed3i th\u01b0\u1eddng'], ['usage_id', 'ID d\u00f2ng ph\u00ed'], ['result', 'K\u1ebft qu\u1ea3 x\u1eed l\u00fd'], ['created_by', 'Ng\u01b0\u1eddi b\u00e1o'], ['created_at', 'L\u00fac b\u00e1o'], ['done_by', 'Ng\u01b0\u1eddi x\u1eed l\u00fd'], ['done_at', 'L\u00fac xong']] },
  moves: { sheet: 'L\u1ecbch s\u1eed \u0111\u1ed5i ph\u00f2ng', cols: [['booking_id', 'ID \u0111\u1eb7t ph\u00f2ng'], ['code', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng'], ['from_rooms', 'Ph\u00f2ng c\u0169'], ['to_rooms', 'Ph\u00f2ng m\u1edbi'], ['from_date', 'T\u1eeb \u0111\u00eam'], ['charge', 'Ch\u00eanh l\u1ec7ch'], ['reason', 'L\u00fd do'], ['created_by', 'Ng\u01b0\u1eddi \u0111\u1ed5i'], ['created_at', 'Th\u1eddi gian']] },
  res_tables: { sheet: 'NH - B\u00e0n', cols: [['id', 'ID'], ['property_id', 'C\u01a1 s\u1edf'], ['name', 'T\u00ean b\u00e0n'], ['area', 'Khu v\u1ef1c'], ['seats', 'S\u1ed1 gh\u1ebf'], ['active', '\u0110ang d\u00f9ng (1/0)'], ['sort', 'Th\u1ee9 t\u1ef1'], ['shape', 'H\u00ecnh (vuong/tron/dai)'], ['pos_x', 'S\u01a1 \u0111\u1ed3 X %'], ['pos_y', 'S\u01a1 \u0111\u1ed3 Y %'], ['pos_w', 'S\u01a1 \u0111\u1ed3 r\u1ed9ng %'], ['pos_h', 'S\u01a1 \u0111\u1ed3 cao %'], ['pos_r', 'Xoay (\u0111\u1ed9)']] },
  menu: { sheet: 'NH - Th\u1ef1c \u0111\u01a1n', cols: [['id', 'ID'], ['property_id', 'C\u01a1 s\u1edf'], ['group', 'Nh\u00f3m m\u00f3n'], ['name', 'T\u00ean m\u00f3n'], ['price', 'Gi\u00e1'], ['unit', '\u0110\u01a1n v\u1ecb'], ['image', '\u1ea2nh (link)'], ['station', 'N\u01a1i l\u00e0m (bep/bar)'], ['desc', 'M\u00f4 t\u1ea3'], ['active', '\u0110ang b\u00e1n (1/0)'], ['sort', 'Th\u1ee9 t\u1ef1']] },
  orders: { sheet: 'NH - \u0110\u01a1n', cols: [['id', 'ID'], ['code', 'M\u00e3 \u0111\u01a1n'], ['property_id', 'C\u01a1 s\u1edf'], ['kind', 'Lo\u1ea1i (ban/mang-ve/phong)'], ['table_id', 'ID b\u00e0n'], ['room_id', 'Ph\u00f2ng'], ['booking_id', 'ID \u0111\u1eb7t ph\u00f2ng'], ['guest_name', 'Kh\u00e1ch'], ['guests', 'S\u1ed1 kh\u00e1ch'],
    ['status', 'Tr\u1ea1ng th\u00e1i (mo/da-tt/ghi-phong/huy/gop)'], ['subtotal', 'Ti\u1ec1n m\u00f3n'], ['discount_pct', 'Gi\u1ea3m %'], ['discount', 'Gi\u1ea3m gi\u00e1'], ['surcharge_pct', 'Ph\u1ee5 thu %'], ['surcharge', 'Ph\u1ee5 thu'], ['surcharge_note', 'L\u00fd do ph\u1ee5 thu'], ['vat_pct', 'VAT %'], ['vat', 'Ti\u1ec1n VAT'], ['total', 'T\u1ed5ng ti\u1ec1n'], ['join_ids', 'B\u00e0n gh\u00e9p th\u00eam (ID)'], ['reserve_at', '\u0110\u1eb7t tr\u01b0\u1edbc l\u00fac'],
    ['method', 'Thanh to\u00e1n'], ['paid_at', 'Thanh to\u00e1n l\u00fac'], ['paid_by', 'Thu ng\u00e2n'], ['usage_id', 'ID d\u00f2ng ghi ph\u00f2ng'], ['note', 'Ghi ch\u00fa'], ['created_by', 'Ng\u01b0\u1eddi m\u1edf'], ['created_at', 'M\u1edf l\u00fac'], ['updated_at', 'C\u1eadp nh\u1eadt l\u00fac']] },
  order_items: { sheet: 'NH - M\u00f3n \u0111\u00e3 g\u1ecdi', cols: [['id', 'ID'], ['order_id', 'ID \u0111\u01a1n'], ['code', 'M\u00e3 \u0111\u01a1n'], ['menu_id', 'ID m\u00f3n'], ['name', 'T\u00ean m\u00f3n'], ['price', '\u0110\u01a1n gi\u00e1'], ['qty', 'S\u1ed1 l\u01b0\u1ee3ng'], ['disc_pct', 'Gi\u1ea3m %'], ['amount', 'Th\u00e0nh ti\u1ec1n'], ['note', 'Ghi ch\u00fa'],
    ['status', 'Tr\u1ea1ng th\u00e1i (cho/moi/xong/huy)'], ['round', 'L\u1ea7n g\u1ecdi'], ['source', 'Ngu\u1ed3n (nv/qr)'], ['station', 'N\u01a1i l\u00e0m'], ['created_by', 'Ng\u01b0\u1eddi g\u1ecdi'], ['created_at', 'G\u1ecdi l\u00fac'], ['done_at', 'B\u1ebfp xong l\u00fac'], ['void_note', 'L\u00fd do h\u1ee7y']] },
  order_logs: { sheet: 'NH - L\u1ecbch s\u1eed \u0111\u01a1n', cols: [['order_id', 'ID \u0111\u01a1n'], ['code', 'M\u00e3 \u0111\u01a1n'], ['at', 'Th\u1eddi gian'], ['username', 'Ng\u01b0\u1eddi'], ['action', 'Thao t\u00e1c'], ['detail', 'Chi ti\u1ebft']] },
  logs: { sheet: 'Nh\u1eadt k\u00fd', cols: [['at', 'Th\u1eddi gian'], ['username', 'Ng\u01b0\u1eddi'], ['action', 'Thao t\u00e1c'], ['detail', 'Chi ti\u1ebft']] },
};
const COL_DEFAULT = { properties: { active: 1, online: 1 }, rooms: { active: 1 }, payments: { kind: 'thu', status: 'ok' }, bookings: { collect: 'hotel' } };
const NUMERIC = { pos_x: 1, pos_y: 1, pos_w: 1, pos_h: 1, pos_r: 1, seats: 1, order_id: 1, menu_id: 1, table_id: 1, guests: 1, subtotal: 1, discount_pct: 1, surcharge_pct: 1, surcharge: 1, vat_pct: 1, vat: 1, disc_pct: 1, round: 1, cap: 1, discount: 1, cancel_fee: 1, commission: 1, fee: 1, usage_id: 1, charge: 1, qty: 1, service_id: 1, req_qty: 1, online: 1, sort: 1, price_whole: 1, price: 1, active: 1, id: 1, adults: 1, children: 1, total: 1, paid: 1, booking_id: 1, amount: 1, ical_feed_id: 1 };
const NUMERIC_EXCEPT = { properties: { id: 1 }, units: { id: 1 }, rooms: { id: 1 } }; // m\u00e3 c\u01a1 s\u1edf/c\u0103n/ph\u00f2ng l\u00e0 ch\u1eef

const DEFAULT_SETTINGS = {
  business: { name: 'H\u01b0\u1eddng \u0110\u1ed7', phone: '', address: 'S\u1ea7m S\u01a1n, Thanh H\u00f3a', checkInTime: '14:00', checkOutTime: '12:00' },
  pricing: { weekendPct: 20, weekendDays: [5, 6], seasons: [] },
  deposit: { pct: 30 },
  theme: { accent: '#d58300', dock: 4, dockItems: [], side: 'light', logo: '', loginBg: '' },
  bank: { bin: '', acc: '', name: '' },
  policy: { holdHours: 24, freeCancelDays: 3, cancelFeePct: 50, noshowNights: 1, earlyPct: 30, latePct: 30, extraGuestFee: 150000, defaultCap: 2, maxDiscountPct: 10, inspectOnCheckout: true },
  ota: { booking: 15, agoda: 18, traveloka: 15, other: 0 },
  restaurant: { props: {}, logo: '', font: 'Be Vietnam Pro', menuPage: '', vatPct: 0, surchargePct: 0, qrOrder: true, qrAuto: false, kitchenPrint: true, paper: '80mm', footer: 'C\u1ea3m \u01a1n qu\u00fd kh\u00e1ch, h\u1eb9n g\u1eb7p l\u1ea1i!', wifi: '' },
  receipt: { title: 'BI\u00caN LAI X\u00c1C NH\u1eacN \u0110\u1eb6T PH\u00d2NG', companyName: '', taxCode: '', hotline: '', email: '', website: '', signer: '', paper: 'a5', showQr: true,
    note: 'Qu\u00fd kh\u00e1ch vui l\u00f2ng xu\u1ea5t tr\u00ecnh CCCD/h\u1ed9 chi\u1ebfu khi nh\u1eadn ph\u00f2ng. Ti\u1ec1n \u0111\u1eb7t c\u1ecdc kh\u00f4ng ho\u00e0n l\u1ea1i n\u1ebfu h\u1ee7y trong v\u00f2ng 3 ng\u00e0y tr\u01b0\u1edbc ng\u00e0y nh\u1eadn ph\u00f2ng.', footer: '' },
};
const ROLES = { admin: 'Qu\u1ea3n l\u00fd', staff: 'L\u1ec5 t\u00e2n', housekeeping: 'Bu\u1ed3ng ph\u00f2ng', restaurant: 'Nh\u00e0 h\u00e0ng (thu ng\u00e2n, ph\u1ee5c v\u1ee5)', kitchen: 'B\u1ebfp / qu\u1ea7y bar' };
const STATUSES = ['pending', 'hold', 'confirmed', 'checkedin', 'checkedout', 'cancelled', 'noshow'];
const BLOCKING = ['pending', 'hold', 'confirmed', 'checkedin'];
const SOURCES = ['direct', 'phone', 'zalo', 'facebook', 'online', 'booking', 'agoda', 'traveloka', 'other'];
const OTA_SOURCES = ['booking', 'agoda', 'traveloka', 'other'];
const HK = ['clean', 'dirty', 'cleaning', 'inspect', 'maint'];
const HK_LABEL = { clean: 'Tr\u1ed1ng s\u1ea1ch', dirty: 'Ch\u1edd d\u1ecdn', cleaning: '\u0110ang d\u1ecdn', inspect: 'Ch\u1edd ki\u1ec3m tra', maint: 'B\u1ea3o tr\u00ec' };
const ENDED = ['cancelled', 'noshow'];
const BANKS = [
  ['970436', 'Vietcombank'], ['970415', 'VietinBank'], ['970418', 'BIDV'], ['970405', 'Agribank'], ['970407', 'Techcombank'], ['970422', 'MB Bank'],
  ['970416', 'ACB'], ['970432', 'VPBank'], ['970423', 'TPBank'], ['970403', 'Sacombank'], ['970443', 'SHB'], ['970441', 'VIB'], ['970448', 'OCB'],
  ['970437', 'HDBank'], ['970426', 'MSB'], ['970431', 'Eximbank'], ['970454', 'Viet Capital Bank'], ['970429', 'SCB'], ['970440', 'SeABank'],
  ['970425', 'ABBANK'], ['970412', 'PVcomBank'], ['970428', 'Nam A Bank'], ['970449', 'LPBank'], ['970419', 'NCB'], ['970427', 'VietABank'],
  ['970433', 'Vietbank'], ['970409', 'Bac A Bank'], ['970430', 'PG Bank'], ['970400', 'Saigonbank'], ['970452', 'KienlongBank'],
];

/* =====================================================================
 * 2. TI\u1ec6N \u00cdCH
 * ===================================================================== */
class HttpError extends Error { constructor(status, message, extra) { super(message); this.status = status; this.extra = extra; } }
const pad = n => String(n).padStart(2, '0');
const isoOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseDate = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const addDays = (s, n) => { const d = parseDate(s); d.setDate(d.getDate() + n); return isoOf(d); };
const nights = (a, b) => Math.round((parseDate(b) - parseDate(a)) / 864e5);
const nowStr = () => { const t = Date.now(); if (!_cache.__now || t - _cache.__now.t > 1000) _cache.__now = { t, s: Utilities.formatDate(new Date(t), TZ, 'yyyy-MM-dd HH:mm:ss') }; return _cache.__now.s; };
const today = () => nowStr().slice(0, 10);
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parseDate(s));
const fmtDate = s => { if (!s) return ''; const p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
const noAccent = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0111/g, 'd').replace(/\u0110/g, 'D');
const dowOf = s => parseDate(s).getDay();

function randomToken(n) {
  let s = '';
  while (s.length < n) s += Utilities.getUuid().replace(/-/g, '');
  return s.slice(0, n);
}
function genCode() {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r = '';
  for (let i = 0; i < 4; i++) r += c[Math.floor(Math.random() * c.length)];
  return 'HD' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + r;
}

const tlv = (id, v) => id + pad(v.length) + v;
function crc16(s) {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
function vietqrPayload(bin, acc, amount, info) {
  const mai = tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', acc)) + tlv('02', 'QRIBFTTA');
  let p = tlv('00', '01') + tlv('01', amount ? '12' : '11') + tlv('38', mai) + tlv('53', '704');
  if (amount) p += tlv('54', String(Math.round(amount)));
  p += tlv('58', 'VN');
  const clean = noAccent(info).replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 25);
  if (clean) p += tlv('62', tlv('08', clean));
  p += '6304';
  return p + crc16(p);
}
const csvCell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
const toCSV = rows => '\ufeff' + rows.map(r => r.map(csvCell).join(',')).join('\r\n');

/* =====================================================================
 * 3. L\u1edaP L\u01afU TR\u1eee TR\u00caN GOOGLE SHEETS
 * ===================================================================== */
let _ss = null, _cache = {}, LOG_BUF = [];
/* Ghi g\u1ed9p: trong m\u1ed9t thao t\u00e1c, m\u1ecdi thay \u0111\u1ed5i \u0111\u01b0\u1ee3c gom l\u1ea1i r\u1ed3i ghi xu\u1ed1ng Sheets m\u1ed9t l\u1ea7n \u1edf cu\u1ed1i (AUTO_FLUSH = false).
   Ngo\u00e0i giao di\u1ec7n (ch\u1ea1y h\u00e0m trong tr\u00ecnh so\u1ea1n th\u1ea3o, trigger) th\u00ec ghi ngay nh\u01b0 c\u0169. */
let AUTO_FLUSH = true, FORCE_FRESH = false;
function ss() { return _ss || (_ss = SpreadsheetApp.getActive() || SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'))); }
function resetCache() { _cache = {}; LOG_BUF = []; }
function isNum(table, key) { return NUMERIC[key] && !(NUMERIC_EXCEPT[table] && NUMERIC_EXCEPT[table][key]); }
class StaleError extends Error {}

function sheetOf(table) {
  const t = _cache[table];
  if (t && t.sh) return t.sh;
  const def = SCHEMA[table];
  let sh = ss().getSheetByName(def.sheet);
  if (!sh) {
    sh = ss().insertSheet(def.sheet);
    sh.getRange(1, 1, 1, def.cols.length).setValues([def.cols.map(c => c[1])]).setFontWeight('bold').setBackground('#d6ecec');
    sh.setFrozenRows(1);
    def.cols.forEach((c, i) => { if (!isNum(table, c[0])) sh.getRange(1, i + 1, sh.getMaxRows(), 1).setNumberFormat('@'); });
  }
  if (t) t.sh = sh;
  return sh;
}

function normalize(v, key) {
  if (v instanceof Date) {
    if (['check_in', 'check_out', 'dob', 'from', 'to', 'use_date', 'from_date', 'entry_date'].includes(key)) return Utilities.formatDate(v, TZ, 'yyyy-MM-dd');
    return Utilities.formatDate(v, TZ, 'yyyy-MM-dd HH:mm:ss');
  }
  return v;
}

/* ---------- B\u1ea3n sao b\u1ea3ng trong b\u1ed9 nh\u1edb \u0111\u1ec7m (CacheService) ----------
   \u0110\u1ecdc m\u1ed9t trang t\u00ednh l\u1edbn m\u1ea5t 0,3\u20131 gi\u00e2y; \u0111\u1ecdc t\u1eeb b\u1ed9 nh\u1edb \u0111\u1ec7m ch\u1ec9 v\u00e0i ch\u1ee5c mili gi\u00e2y.
   B\u1ed9 nh\u1edb \u0111\u1ec7m \u0111\u01b0\u1ee3c c\u1eadp nh\u1eadt ngay sau m\u1ed7i l\u1ea7n ph\u1ea7n m\u1ec1m ghi, b\u1ecb x\u00f3a khi c\u00f3 ng\u01b0\u1eddi s\u1eeda tay tr\u00ean Google Sheets
   (onEdit, khiSheetThayDoi) v\u00e0 t\u1ef1 h\u1ebft h\u1ea1n sau 20 ph\u00fat. Tr\u01b0\u1edbc khi ghi, ph\u1ea7n m\u1ec1m c\u00f2n so l\u1ea1i c\u00e1c d\u00f2ng s\u1ebd ghi
   v\u1edbi Google Sheets; n\u1ebfu l\u1ec7ch th\u00ec \u0111\u1ecdc l\u1ea1i t\u1eeb Sheets v\u00e0 l\u00e0m l\u1ea1i thao t\u00e1c, n\u00ean kh\u00f4ng th\u1ec3 ghi \u0111\u00e8 nh\u1ea7m. */
const SNAP_TABLES = { properties: 1, units: 1, rooms: 1, bookings: 1, guests: 1, payments: 1, users: 1, settings: 1, feeds: 1, services: 1, usages: 1, blocks: 1, tickets: 1, moves: 1 };
const SNAP_TTL = 1200, SNAP_CHUNK = 24000;
const snapKey = table => 'tb4_' + table;
function snapGet(table) {
  if (!SNAP_TABLES[table] || FORCE_FRESH) return null;
  try {
    const c = CacheService.getScriptCache(), base = snapKey(table), meta = c.get(base);
    if (!meta) return null;
    const p = meta.split('|'), stamp = p[0], n = +p[1], keys = [];
    for (let i = 0; i < n; i++) keys.push(base + '_' + i);
    const got = c.getAll(keys);
    let s = '';
    for (let i = 0; i < keys.length; i++) { const v = got[keys[i]]; if (!v || v.slice(0, stamp.length + 1) !== stamp + '|') return null; s += v.slice(stamp.length + 1); }
    return JSON.parse(s);
  } catch (e) { return null; }
}
function snapPut(table, values) {
  if (!SNAP_TABLES[table]) return;
  try {
    const c = CacheService.getScriptCache(), base = snapKey(table), s = JSON.stringify(values), stamp = randomToken(6), o = {};
    let n = 0;
    for (let i = 0; i < s.length; i += SNAP_CHUNK) o[base + '_' + (n++)] = stamp + '|' + s.slice(i, i + SNAP_CHUNK);
    if (n > 400) { snapDrop(table); return; }
    c.putAll(o, SNAP_TTL);
    c.put(base, stamp + '|' + n, SNAP_TTL);
  } catch (e) { snapDrop(table); }
}
function snapDrop(table) { try { CacheService.getScriptCache().remove(snapKey(table)); } catch (e) {} }
function snapDropAll() { try { CacheService.getScriptCache().removeAll(Object.keys(SNAP_TABLES).map(snapKey)); } catch (e) {} }
/** Trigger \u0111\u01a1n gi\u1ea3n: c\u00f3 ng\u01b0\u1eddi s\u1eeda tay tr\u00ean Google Sheets th\u00ec b\u1ecf b\u1ea3n sao c\u1ee7a trang \u0111\u00f3 */
function onEdit(e) {
  try {
    const name = e && e.range && e.range.getSheet().getName();
    const t = Object.keys(SCHEMA).find(k => SCHEMA[k].sheet === name);
    if (t) snapDrop(t); else snapDropAll();
  } catch (x) { snapDropAll(); }
}
/** Trigger c\u00e0i \u0111\u1eb7t (onChange): th\u00eam/x\u00f3a d\u00f2ng, c\u1ed9t, \u0111\u1ed5i t\u00ean trang\u2026 th\u00ec b\u1ecf to\u00e0n b\u1ed9 b\u1ea3n sao */
function khiSheetThayDoi() { snapDropAll(); }

function colKeys(table, header) {
  const k = '__keys_' + table + '|' + header.join('|');
  if (!_cache[k]) _cache[k] = header.map(h => { const col = SCHEMA[table].cols.find(c => c[1] === h); return col ? col[0] : ''; });
  return _cache[k];
}
function normRow(table, row, header) {
  const keys = colKeys(table, header);
  return row.map((v, j) => (v instanceof Date ? normalize(v, keys[j]) : v));
}
// \u0110\u1ecdc c\u1ea3 b\u1ea3ng th\u00e0nh m\u1ea3ng \u0111\u1ed1i t\u01b0\u1ee3ng; _r l\u00e0 s\u1ed1 d\u00f2ng tr\u00ean trang t\u00ednh
function load(table, fresh) {
  if (_cache[table] && !fresh) return _cache[table];
  const def = SCHEMA[table];
  let values = fresh ? null : snapGet(table), fromSnap = !!values, sh = null;
  if (!values) {
    sh = sheetOf(table);
    values = sh.getDataRange().getValues();
    let header = (values[0] || []).map(h => String(h).trim());
    /* B\u1ea3n 19/11 l\u1ee1 \u0111\u1ed5i t\u00ean c\u1ed9t vai tr\u00f2 n\u00ean Sheets b\u1ecb th\u00eam m\u1ed9t c\u1ed9t m\u1edbi: g\u1ed9p l\u1ea1i v\u00e0o c\u1ed9t c\u0169 */
    if (table === 'users') {
      const nl = 'Vai tr\u00f2 (admin/staff/housekeeping/restaurant/kitchen)', ol = 'Vai tr\u00f2 (admin/staff/housekeeping)', ni = header.indexOf(nl), oi = header.indexOf(ol);
      if (ni >= 0) {
        if (oi >= 0) {
          if (values.length > 1) sh.getRange(2, oi + 1, values.length - 1, 1).setValues(values.slice(1).map(r => [String(r[oi] || '').trim() || String(r[ni] || '').trim()]));
          sh.deleteColumn(ni + 1);
        } else sh.getRange(1, ni + 1).setValue(ol);
        values = sh.getDataRange().getValues();
        header = (values[0] || []).map(h => String(h).trim());
      }
    }
    const missing = def.cols.filter(c => header.indexOf(c[1]) < 0);
    if (missing.length && header.length) {
      missing.forEach(c => {
        const col = header.length + 1;
        sh.getRange(1, col, 1, 1).setValues([[c[1]]]);
        if (!isNum(table, c[0])) sh.getRange(2, col, Math.max(1, sh.getMaxRows() - 1), 1).setNumberFormat('@');
        const dv = (COL_DEFAULT[table] || {})[c[0]];
        if (dv !== undefined && values.length > 1) sh.getRange(2, col, values.length - 1, 1).setValues(values.slice(1).map(() => [dv]));
        header.push(c[1]);
      });
      values = sh.getDataRange().getValues();
    }
    header = (values[0] || []).map(h => String(h).trim());
    values = values.map((r, i) => (i ? normRow(table, r, header) : header));
    snapPut(table, values);
  }
  const header = (values[0] || []).map(h => String(h).trim());
  const idx = def.cols.map(c => header.indexOf(c[1]));
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    if (row.every(v => v === '' || v === null)) continue;
    const o = { _r: i + 1 };
    def.cols.forEach((c, j) => {
      let v = idx[j] >= 0 ? row[idx[j]] : '';
      if (isNum(table, c[0])) v = v === '' || v === null ? 0 : Number(v) || 0; else v = v == null ? '' : String(v);
      o[c[0]] = v;
    });
    rows.push(o);
  }
  _cache[table] = { rows, header, idx, sh, values, len0: values.length, fromSnap, dirty: {}, orig: {}, pend: [] };
  return _cache[table];
}
const all = table => load(table).rows;

function rowValues(table, o, width) {
  const t = load(table), arr = new Array(width).fill('');
  SCHEMA[table].cols.forEach((c, j) => { if (t.idx[j] >= 0) arr[t.idx[j]] = o[c[0]] == null ? '' : o[c[0]]; });
  return arr;
}
function rowFormats(table, width) {
  const t = load(table), arr = new Array(width).fill('General');
  SCHEMA[table].cols.forEach((c, j) => { if (t.idx[j] >= 0 && !isNum(table, c[0])) arr[t.idx[j]] = '@'; });
  return arr;
}
function touched(table) { if (table === 'payments') delete _cache.__pay; if (table === 'usages') delete _cache.__svc; }
function insert(table, o) {
  const t = load(table);
  touched(table);
  o._r = t.values.length + 1;
  t.values.push(rowValues(table, o, t.header.length));
  t.pend.push(o._r);
  t.rows.push(o);
  if (AUTO_FLUSH) flushAll();
  return o;
}
function insertMany(table, list) {
  if (!list.length) return;
  const keep = AUTO_FLUSH; AUTO_FLUSH = false;
  try { list.forEach(o => insert(table, o)); } finally { AUTO_FLUSH = keep; }
  if (AUTO_FLUSH) flushAll();
}
function update(table, o) {
  const t = load(table);
  touched(table);
  if (t.pend.indexOf(o._r) < 0 && !(o._r in t.orig)) t.orig[o._r] = (t.values[o._r - 1] || []).slice();
  t.values[o._r - 1] = rowValues(table, o, t.header.length);
  if (t.pend.indexOf(o._r) < 0) t.dirty[o._r] = 1;
  if (AUTO_FLUSH) flushAll();
}
function removeWhere(table, pred) {
  flushAll();
  touched(table);
  delete _cache[table];
  const t = load(table, true);
  const del = t.rows.filter(pred).map(o => o._r).sort((a, b) => b - a);
  if (del.length) {
    snapDrop(table);
    const sh = sheetOf(table);
    /* x\u00f3a c\u00e1c d\u00f2ng li\u1ec1n nhau m\u1ed9t l\u1ea7n */
    let i = 0;
    while (i < del.length) { let j = i; while (j + 1 < del.length && del[j + 1] === del[j] - 1) j++; sh.deleteRows(del[j], j - i + 1); i = j + 1; }
    delete _cache[table];
  }
  return del.length;
}
const cellStr = v => (v === null || v === undefined ? '' : String(v));
/* So kh\u1edbp n\u1edbi l\u1ecfng: Google Sheets c\u00f3 th\u1ec3 t\u1ef1 \u0111\u1ed5i chu\u1ed7i s\u1ed1 th\u00e0nh s\u1ed1 ("0912\u2026" th\u00e0nh 912\u2026) */
const sameCell = (a, b) => { const x = cellStr(a), y = cellStr(b); return x === y || (x !== '' && y !== '' && !isNaN(x) && !isNaN(y) && Number(x) === Number(y)); };
const sameRow = (a, b) => { const n = Math.max(a.length, b.length); for (let i = 0; i < n; i++) if (!sameCell(a[i], b[i])) return false; return true; };
/** Ghi m\u1ecdi thay \u0111\u1ed5i \u0111ang ch\u1edd xu\u1ed1ng Google Sheets. Ki\u1ec3m tra tr\u01b0\u1edbc, ghi sau: n\u1ebfu d\u1eef li\u1ec7u tr\u00ean Sheets \u0111\u00e3 l\u1ec7ch th\u00ec kh\u00f4ng ghi g\u00ec c\u1ea3. */
function flushAll() {
  const tables = Object.keys(_cache).filter(k => k.indexOf('__') !== 0 && _cache[k] && (_cache[k].pend.length || Object.keys(_cache[k].dirty).length));
  /* 1. Ki\u1ec3m tra: ch\u1ec9 v\u1edbi b\u1ea3ng \u0111\u1ecdc t\u1eeb b\u1ed9 nh\u1edb \u0111\u1ec7m */
  tables.forEach(k => {
    const t = _cache[k];
    if (!t.fromSnap) return;
    const sh = sheetOf(k);
    if (sh.getLastRow() !== t.len0) throw new StaleError(k);
    const rs = Object.keys(t.dirty).map(Number);
    if (!rs.length) return;
    const lo = Math.min.apply(null, rs), hi = Math.max.apply(null, rs);
    const cur = sh.getRange(lo, 1, hi - lo + 1, t.header.length).getValues();
    rs.forEach(r => { if (!sameRow(normRow(k, cur[r - lo], t.header), t.orig[r] || [])) throw new StaleError(k); });
  });
  /* 2. Ghi */
  tables.forEach(k => {
    const t = _cache[k], sh = sheetOf(k), w = t.header.length;
    snapDrop(k);
    const rs = Object.keys(t.dirty).map(Number).sort((a, b) => a - b);
    let i = 0;
    while (i < rs.length) { let j = i; while (j + 1 < rs.length && rs[j + 1] === rs[j] + 1) j++; sh.getRange(rs[i], 1, j - i + 1, w).setValues(t.values.slice(rs[i] - 1, rs[j])); i = j + 1; }
    if (t.pend.length) {
      const r0 = t.pend[0], n = t.pend.length;
      if (r0 + n - 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), n + 50);
      const rg = sh.getRange(r0, 1, n, w);
      rg.setNumberFormats(t.pend.map(() => rowFormats(k, w)));
      rg.setValues(t.values.slice(r0 - 1, r0 - 1 + n));
    }
    t.dirty = {}; t.orig = {}; t.pend = []; t.len0 = t.values.length; t.fromSnap = false;
    snapPut(k, t.values);
  });
  if (tables.some(k => ['properties', 'units', 'rooms', 'services', 'settings'].indexOf(k) >= 0)) { try { CacheService.getScriptCache().remove('site_v2'); } catch (e) {} }
  flushLogs();
}
function nextId(table) { return all(table).reduce((m, o) => Math.max(m, o.id || 0), 0) + 1; }
/* Ch\u1ec9 m\u1ee5c tra nhanh theo kh\u00f3a (thay cho t\u00ecm tu\u1ea7n t\u1ef1 m\u1ed7i l\u1ea7n) */
function indexOf(table, key) {
  const k = '__ix_' + table + '_' + key;
  const rows = all(table);
  if (_cache[k] && _cache[k].rows === rows && _cache[k].n === rows.length) return _cache[k].m;
  const m = {};
  rows.forEach(o => { m[o[key]] = o; });
  _cache[k] = { rows, n: rows.length, m };
  return m;
}

/* C\u00e0i \u0111\u1eb7t: \u0111\u1ecdc m\u1ed9t l\u1ea7n m\u1ed7i thao t\u00e1c */
function getSetting(key) {
  const ck = '__set_' + key;
  if (!_cache[ck]) {
    const r = all('settings').find(s => s.key === key);
    let v = {};
    if (r) { try { v = JSON.parse(r.value); } catch (e) { v = {}; } }
    _cache[ck] = { v: DEFAULT_SETTINGS[key] ? Object.assign({}, DEFAULT_SETTINGS[key], v) : (r ? v : null) };
  }
  const v = _cache[ck].v;
  return v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({}, v) : v;
}
function setSetting(key, value) {
  delete _cache['__set_' + key];
  const r = all('settings').find(s => s.key === key);
  if (r) { r.value = JSON.stringify(value); update('settings', r); } else insert('settings', { key, value: JSON.stringify(value) });
}
function allSettings() { const o = {}; Object.keys(DEFAULT_SETTINGS).forEach(k => { o[k] = getSetting(k); }); return o; }
/* Nh\u1eadt k\u00fd: ch\u1ec9 n\u1ed1i th\u00eam d\u00f2ng, kh\u00f4ng \u0111\u1ecdc l\u1ea1i c\u1ea3 trang nh\u1eadt k\u00fd */
function log(username, action, detail) {
  try { LOG_BUF.push({ at: nowStr(), username: username || '', action, detail: typeof detail === 'string' ? detail : JSON.stringify(detail || '') }); if (AUTO_FLUSH) flushLogs(); } catch (e) {}
}
function flushLogs() {
  if (!LOG_BUF.length) return;
  const list = LOG_BUF; LOG_BUF = [];
  try {
    const def = SCHEMA.logs, sh = sheetOf('logs');
    const c = CacheService.getScriptCache();
    let header = null;
    try { header = JSON.parse(c.get('hdr_logs') || 'null'); } catch (e) {}
    if (!header) { header = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(h => String(h).trim()); if (def.cols.some(x => header.indexOf(x[1]) < 0)) { load('logs', true); header = _cache.logs.header; } c.put('hdr_logs', JSON.stringify(header), 21600); }
    const rows = list.map(o => header.map(h => { const col = def.cols.find(x => x[1] === h); return col ? o[col[0]] : ''; }));
    const r0 = sh.getLastRow() + 1;
    if (r0 + rows.length - 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), rows.length + 200);
    const rg = sh.getRange(r0, 1, rows.length, header.length);
    rg.setNumberFormat('@');
    rg.setValues(rows);
    delete _cache.logs;
  } catch (e) { console.error('log: ' + e); }
}
function icalToken() {
  const p = PropertiesService.getScriptProperties();
  let t = p.getProperty('ICAL_TOKEN');
  if (!t) { t = randomToken(24); p.setProperty('ICAL_TOKEN', t); }
  return t;
}

/* =====================================================================
 * 4. \u0110\u0102NG NH\u1eacP & PH\u00c2N QUY\u1ec0N
 * ===================================================================== */
function hashPassword(pw, salt) {
  salt = salt || randomToken(16);
  let h = salt + '|' + pw;
  for (let i = 0; i < 300; i++) h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + pw, Utilities.Charset.UTF_8));
  return 'sha256x300$' + salt + '$' + h;
}
function verifyPassword(pw, stored) {
  const p = String(stored || '').split('$');
  return p.length === 3 && hashPassword(String(pw), p[1]) === stored;
}
function sessionUser(token) {
  if (!token) return null;
  const c = CacheService.getScriptCache();
  let v = c.get('s_' + token);
  if (!v) {
    /* Phi\u00ean \u201cGhi nh\u1edb \u0111\u0103ng nh\u1eadp\u201d l\u01b0u l\u00e2u d\u00e0i */
    const r = PropertiesService.getScriptProperties().getProperty('rs_' + token);
    if (r) { const parts = r.split('|'); if (+parts[1] > Date.now()) v = parts[0]; else PropertiesService.getScriptProperties().deleteProperty('rs_' + token); }
  }
  if (!v) return null;
  const u = all('users').find(x => x.username === v && Number(x.active) !== 0);
  if (!u) return null;
  c.put('s_' + token, v, SESSION_HOURS * 3600);
  return { id: u.id, username: u.username, name: u.name, role: u.role };
}
function need(user, roles) {
  if (!user) throw new HttpError(401, 'B\u1ea1n c\u1ea7n \u0111\u0103ng nh\u1eadp');
  if (roles && roles.length && roles.indexOf(user.role) < 0) throw new HttpError(403, 'T\u00e0i kho\u1ea3n c\u1ee7a b\u1ea1n kh\u00f4ng c\u00f3 quy\u1ec1n l\u00e0m vi\u1ec7c n\u00e0y');
}
function throttle(key, max, seconds) {
  const c = CacheService.getScriptCache(), k = 'rl_' + key;
  const n = Number(c.get(k) || 0) + 1;
  c.put(k, String(n), seconds);
  if (n > max) throw new HttpError(429, 'Thao t\u00e1c qu\u00e1 nhi\u1ec1u l\u1ea7n, vui l\u00f2ng th\u1eed l\u1ea1i sau \u00edt ph\u00fat');
}

/* =====================================================================
 * 5. NGHI\u1ec6P V\u1ee4 \u0110\u1eb6T PH\u00d2NG
 * ===================================================================== */
const roomList = b => String(b.rooms || '').split(',').map(s => s.trim()).filter(Boolean);
const getProperty = id => indexOf('properties', 'id')[id];
const getUnit = id => indexOf('units', 'id')[id];
const getRoom = id => { const r = indexOf('rooms', 'id')[id]; return r && Number(r.active) !== 0 ? r : undefined; };
function structure() {
  const by = (a, b) => (a.sort || 0) - (b.sort || 0);
  const strip = o => { const x = Object.assign({}, o); delete x._r; return x; };
  return {
    properties: all('properties').slice().sort(by).map(strip),
    units: all('units').filter(u => all('rooms').some(r => r.unit_id === u.id && Number(r.active) !== 0)).slice().sort(by).map(strip),
    rooms: all('rooms').filter(r => Number(r.active) !== 0).slice().sort(by).map(r => Object.assign(strip(r), { hk_status: r.hk_status || 'clean' })),
  };
}
/* Gi\u1eef ph\u00f2ng qu\u00e1 h\u1ea1n th\u00ec kh\u00f4ng c\u00f2n ch\u1eb7n ph\u00f2ng (t\u1ef1 nh\u1ea3) */
function holdExpired(b) { return b.status === 'hold' && !!b.hold_until && String(b.hold_until) < nowStr(); }
function isBlocking(b) { return BLOCKING.indexOf(b.status) >= 0 && !holdExpired(b); }
function blocksOn(checkIn, checkOut) { return all('blocks').filter(k => k.from < checkOut && checkIn < k.to); }
function releaseExpiredHolds() {
  let n = 0;
  all('bookings').filter(holdExpired).forEach(b => { b.status = 'cancelled'; b.cancel_note = 'T\u1ef1 nh\u1ea3: qu\u00e1 h\u1ea1n gi\u1eef ph\u00f2ng ' + b.hold_until; b.updated_at = nowStr(); update('bookings', b); log('he-thong', 'tu-nha-giu-phong', { code: b.code, holdUntil: b.hold_until }); n++; });
  return n;
}
function busyRooms(checkIn, checkOut, excludeId) {
  const m = {};
  blocksOn(checkIn, checkOut).forEach(k => { m[k.room_id] = { id: 0, code: 'KH\u00d3A', block: true, reason: k.reason, from: k.from, to: k.to }; });
  all('bookings').forEach(b => {
    if (!isBlocking(b) || b.id === excludeId) return;
    if (b.check_in < checkOut && checkIn < b.check_out) roomList(b).forEach(r => { m[r] = { id: b.id, code: b.code }; });
  });
  return m;
}
function nightFactor(day, pricing) {
  let pct = 0;
  if ((pricing.weekendDays || [5, 6]).map(Number).indexOf(dowOf(day)) >= 0) pct = Math.max(pct, +pricing.weekendPct || 0);
  (pricing.seasons || []).forEach(s => { if (s.from && s.to && s.from <= day && day <= s.to) pct = Math.max(pct, +s.pct || 0); });
  return 1 + pct / 100;
}
function resolveRooms(propertyId, mode, roomIds, unitIds) {
  const prop = getProperty(propertyId);
  if (!prop) throw new HttpError(400, 'C\u01a1 s\u1edf kh\u00f4ng t\u1ed3n t\u1ea1i');
  if (Number(prop.active) === 0) throw new HttpError(400, 'C\u01a1 s\u1edf n\u00e0y \u0111ang \u1ea9n, h\u00e3y b\u1eadt l\u1ea1i trong C\u00e0i \u0111\u1eb7t n\u1ebfu c\u1ea7n \u0111\u1eb7t ph\u00f2ng');
  if (prop.kind === 'whole') mode = 'whole';
  if (prop.kind === 'room') mode = 'room';
  if (mode !== 'whole' && mode !== 'room') throw new HttpError(400, 'H\u00ecnh th\u1ee9c thu\u00ea kh\u00f4ng h\u1ee3p l\u1ec7');
  let rooms = [], units = [];
  if (mode === 'whole') {
    const ids = {};
    (unitIds || []).forEach(u => { ids[u] = 1; });
    (roomIds || []).forEach(r => { const rm = getRoom(r); if (rm) ids[rm.unit_id] = 1; });
    units = Object.keys(ids).map(getUnit).filter(u => u && u.property_id === prop.id);
    if (!units.length) throw new HttpError(400, 'H\u00e3y ch\u1ecdn \u00edt nh\u1ea5t m\u1ed9t c\u0103n');
    units.forEach(u => { rooms = rooms.concat(all('rooms').filter(r => r.unit_id === u.id && Number(r.active) !== 0)); });
  } else {
    const seen = {};
    rooms = (roomIds || []).filter(r => !seen[r] && (seen[r] = 1)).map(getRoom).filter(r => r && r.property_id === prop.id);
    if (!rooms.length) throw new HttpError(400, 'H\u00e3y ch\u1ecdn \u00edt nh\u1ea5t m\u1ed9t ph\u00f2ng');
  }
  return { prop, mode, rooms, units };
}
function quote(q) {
  if (!isDate(q.checkIn) || !isDate(q.checkOut) || q.checkOut <= q.checkIn) throw new HttpError(400, 'Ng\u00e0y nh\u1eadn/tr\u1ea3 ph\u00f2ng kh\u00f4ng h\u1ee3p l\u1ec7');
  if (nights(q.checkIn, q.checkOut) > 90) throw new HttpError(400, 'M\u1ed9t \u0111\u1eb7t ph\u00f2ng t\u1ed1i \u0111a 90 \u0111\u00eam');
  const r = resolveRooms(q.propertyId, q.mode, q.roomIds, q.unitIds);
  const pricing = getSetting('pricing');
  const base = r.mode === 'whole' ? r.units.reduce((s, u) => s + (u.price_whole || 0), 0) : r.rooms.reduce((s, x) => s + (x.price || 0), 0);
  let total = 0;
  const perNight = [];
  for (let d = q.checkIn; d < q.checkOut; d = addDays(d, 1)) {
    const p = Math.round(base * nightFactor(d, pricing) / 1000) * 1000;
    perNight.push({ date: d, price: p });
    total += p;
  }
  const busy = busyRooms(q.checkIn, q.checkOut, q.excludeId || 0);
  const conflicts = r.rooms.filter(x => busy[x.id]).map(x => ({ room: x.id, name: x.name, booking: busy[x.id].code, block: !!busy[x.id].block, reason: busy[x.id].reason || '' }));
  return Object.assign(r, { total, perNight, conflicts });
}
function cleanInput(b) {
  const s = (v, n) => (v == null ? '' : String(v).trim().slice(0, n || 500));
  return {
    guest_name: s(b.guestName, 120), phone: s(b.phone, 30), email: s(b.email, 120), id_no: s(b.idNo, 40), nationality: s(b.nationality == null ? 'Vi\u1ec7t Nam' : b.nationality, 60),
    adults: Math.max(1, Math.min(99, parseInt(b.adults, 10) || 1)), children: Math.max(0, Math.min(99, parseInt(b.children, 10) || 0)),
    source: SOURCES.indexOf(b.source) >= 0 ? b.source : 'direct', status: STATUSES.indexOf(b.status) >= 0 ? b.status : 'confirmed',
    note: s(b.note), ota_ref: s(b.otaRef, 60),
    inv_company: s(b.invCompany, 160), inv_tax: s(b.invTax, 20), inv_address: s(b.invAddress, 200), inv_email: s(b.invEmail, 120),
    collect: b.collect === 'ota' ? 'ota' : 'hotel',
  };
}
function holdDeadline(v) {
  if (v && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(String(v))) return String(v).replace('T', ' ').slice(0, 16) + ':00';
  return Utilities.formatDate(new Date(Date.now() + (+getSetting('policy').holdHours || 24) * 3600e3), TZ, 'yyyy-MM-dd HH:mm:ss');
}
function calcCommission(source, total, given) {
  if (given !== undefined && given !== null && given !== '') return Math.max(0, Math.round(+given || 0));
  if (OTA_SOURCES.indexOf(source) < 0) return 0;
  const pct = +(getSetting('ota')[source] || 0);
  return Math.round(total * pct / 100 / 1000) * 1000;
}
function conflictMsg(c) {
  const bl = c.filter(x => x.block), bk = c.filter(x => !x.block), out = [];
  if (bk.length) out.push('Ph\u00f2ng ' + bk.map(x => x.name).join(', ') + ' \u0111\u00e3 c\u00f3 \u0111\u1eb7t ph\u00f2ng ' + bk[0].booking + ' trong kho\u1ea3ng ng\u00e0y n\u00e0y');
  if (bl.length) out.push('Ph\u00f2ng ' + bl.map(x => x.name).join(', ') + ' \u0111ang kh\u00f3a' + (bl[0].reason ? ' (' + bl[0].reason + ')' : '') + ' trong kho\u1ea3ng ng\u00e0y n\u00e0y');
  return out.join('. ');
}
function syncPaid(b) {
  b.paid = all('payments').filter(p => p.booking_id === b.id && (!p.status || p.status === 'ok')).reduce((s, p) => s + p.amount, 0);
}
function setGuestsRaw(b, guests) {
  removeWhere('guests', g => g.booking_id === b.id);
  const list = [];
  (guests || []).slice(0, 60).forEach(g => {
    const s = v => String(v == null ? '' : v).trim().slice(0, 200);
    if (!s(g.name)) return;
    const rl = roomList(b);
    list.push({ booking_id: b.id, name: s(g.name), dob: isDate(g.dob) ? g.dob : '', gender: s(g.gender), id_type: s(g.idType || 'CCCD'), id_no: s(g.idNo).replace(/\s+/g, '').toUpperCase(), nationality: s(g.nationality || 'Vi\u1ec7t Nam'), address: s(g.address), phone: s(g.phone),
      role: ['Tr\u01b0\u1edfng \u0111o\u00e0n', 'Ng\u01b0\u1eddi l\u1edbn', 'Tr\u1ebb em'].indexOf(g.role) >= 0 ? g.role : 'Ng\u01b0\u1eddi l\u1edbn', room_id: rl.indexOf(g.roomId) >= 0 ? g.roomId : '', purpose: s(g.purpose || 'Du l\u1ecbch'), email: s(g.email),
      visa_type: s(g.visaType), visa_no: s(g.visaNo).toUpperCase(), entry_date: isDate(g.entryDate) ? g.entryDate : '', entry_gate: s(g.entryGate) });
  });
  insertMany('guests', list);
}
function createBooking(input, user, extra) {
  extra = extra || {};
  const q = quote({ propertyId: input.propertyId, mode: input.mode, roomIds: input.roomIds, unitIds: input.unitIds, checkIn: input.checkIn, checkOut: input.checkOut });
  if (q.conflicts.length) throw new HttpError(409, conflictMsg(q.conflicts));
  const c = cleanInput(input);
  if (!c.guest_name) throw new HttpError(400, 'Nh\u1eadp t\u00ean kh\u00e1ch');
  const total = input.total != null && input.total !== '' ? Math.max(0, Math.round(+input.total || 0)) : q.total;
  let code = genCode();
  while (all('bookings').some(b => b.code === code)) code = genCode();
  const now = nowStr(), who = user ? user.username : 'khach-online';
  const b = Object.assign({ id: nextId('bookings'), code, property_id: q.prop.id, mode: q.mode, rooms: q.rooms.map(r => r.id).join(','), check_in: input.checkIn, check_out: input.checkOut,
    total, paid: 0, ota_uid: extra.otaUid || '', ical_feed_id: extra.feedId || 0, created_by: who, created_at: now, updated_at: now }, c);
  if (extra.status) b.status = extra.status;
  if (extra.groupCode) b.group_code = extra.groupCode;
  if (b.status === 'hold') b.hold_until = holdDeadline(input.holdUntil);
  b.commission = calcCommission(b.source, total, input.commission);
  if (b.status === 'noshow') b.status = 'cancelled';
  const paid = Math.max(0, Math.round(+input.paid || 0));
  if (paid) { ensurePaymentIds(); insert('payments', { id: nextId('payments'), booking_id: b.id, code, amount: paid, method: input.payMethod || 'Ti\u1ec1n m\u1eb7t', note: 'Thu khi t\u1ea1o \u0111\u1eb7t ph\u00f2ng', created_by: who, created_at: now, kind: 'thu', status: input.payPending ? 'cho-xac-minh' : 'ok', payer: String(input.payer || '').slice(0, 80) }); b.paid = input.payPending ? 0 : paid; }
  insert('bookings', b);
  if (input.guests && input.guests.length) setGuestsRaw(b, input.guests);
  else insert('guests', { booking_id: b.id, name: c.guest_name, dob: '', gender: '', id_type: 'CCCD', id_no: c.id_no, nationality: c.nationality, address: '', phone: c.phone });
  log(who, 'tao-dat-phong', { code, property: q.prop.id, checkIn: input.checkIn, checkOut: input.checkOut });
  return getBooking(b.id);
}
function findBooking(id) {
  const b = indexOf('bookings', 'id')[id];
  if (!b) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y \u0111\u1eb7t ph\u00f2ng');
  return b;
}
function updateBooking(id, input, user) {
  const b = findBooking(id);
  const q = quote({ propertyId: input.propertyId, mode: input.mode, roomIds: input.roomIds, unitIds: input.unitIds, checkIn: input.checkIn, checkOut: input.checkOut, excludeId: id });
  const c = cleanInput(input);
  if (BLOCKING.indexOf(c.status) >= 0 && q.conflicts.length) throw new HttpError(409, conflictMsg(q.conflicts));
  if (!c.guest_name) throw new HttpError(400, 'Nh\u1eadp t\u00ean kh\u00e1ch');
  const total = input.total != null && input.total !== '' ? Math.max(0, Math.round(+input.total || 0)) : q.total;
  if (c.status === 'noshow') throw new HttpError(400, 'D\u00f9ng n\u00fat \u201cKh\u00e1ch kh\u00f4ng \u0111\u1ebfn\u201d \u0111\u1ec3 ghi nh\u1eadn No-show');
  const before = { check_in: b.check_in, check_out: b.check_out, total: b.total, rooms: b.rooms, status: b.status, adults: b.adults, children: b.children, guest_name: b.guest_name, phone: b.phone, source: b.source };
  Object.assign(b, c, { property_id: q.prop.id, mode: q.mode, rooms: q.rooms.map(r => r.id).join(','), check_in: input.checkIn, check_out: input.checkOut, total, updated_at: nowStr() });
  if (b.status === 'hold') b.hold_until = holdDeadline(input.holdUntil || b.hold_until); else b.hold_until = '';
  b.commission = calcCommission(b.source, total, input.commission);
  update('bookings', b);
  const changes = {};
  Object.keys(before).forEach(k => { if (String(before[k]) !== String(b[k])) changes[k] = [before[k], b[k]]; });
  log(user.username, 'sua-dat-phong', { code: b.code, changes });
  return getBooking(id);
}
function isForeign(n) { const x = noAccent(n).toLowerCase().trim(); return !!x && ['viet nam', 'vietnam', 'vn', 'viet'].indexOf(x) < 0; }
function roomCap(r) { return +r.cap || +getSetting('policy').defaultCap || 2; }
function capOf(b) { return roomList(b).reduce((s, id) => { const r = getRoom(id); return s + (r ? roomCap(r) : 0); }, 0); }
function checkinIssues(b, display) {
  const out = [], t = today();
  const rs = roomList(b).map(getRoom).filter(Boolean);
  const notClean = rs.filter(r => (r.hk_status || 'clean') !== 'clean');
  if (notClean.length) out.push('Ph\u00f2ng ch\u01b0a s\u1eb5n s\u00e0ng: ' + notClean.map(r => r.name + ' (' + (HK_LABEL[r.hk_status] || r.hk_status) + ')').join(', '));
  if (t < b.check_in && !display) out.push('Kh\u00e1ch \u0111\u1ebfn s\u1edbm h\u01a1n ng\u00e0y \u0111\u1eb7t (' + fmtDate(b.check_in) + '): h\u1ec7 th\u1ed1ng s\u1ebd d\u1eddi ng\u00e0y nh\u1eadn ph\u00f2ng v\u1ec1 h\u00f4m nay v\u00e0 c\u1ed9ng ti\u1ec1n c\u00e1c \u0111\u00eam th\u00eam');
  const gs = all('guests').filter(g => g.booking_id === b.id);
  const noId = gs.filter(g => !String(g.id_no || '').trim());
  if (!gs.length || noId.length) out.push('C\u00f2n ' + (gs.length ? noId.length : 1) + ' kh\u00e1ch ch\u01b0a c\u00f3 s\u1ed1 gi\u1ea5y t\u1edd (CCCD/h\u1ed9 chi\u1ebfu) \u0111\u1ec3 khai b\u00e1o t\u1ea1m tr\u00fa');
  const fo = gs.filter(g => isForeign(g.nationality)).map(shapeGuest).filter(g => guestMissing(g).length);
  if (fo.length) out.push('Kh\u00e1ch n\u01b0\u1edbc ngo\u00e0i c\u00f2n thi\u1ebfu th\u00f4ng tin khai b\u00e1o t\u1ea1m tr\u00fa: ' + fo.map(g => g.name + ' (' + guestMissing(g).join(', ') + ')').join('; '));
  const people = (+b.adults || 0) + (+b.children || 0), cap = capOf(b);
  if (cap && people > cap) out.push('S\u1ed1 kh\u00e1ch ' + people + ' v\u01b0\u1ee3t s\u1ee9c ch\u1ee9a ' + cap + ' ng\u01b0\u1eddi: c\u00e2n nh\u1eafc ph\u1ee5 thu th\u00eam ng\u01b0\u1eddi');
  return out;
}
function setStatus(id, status, user, opt) {
  opt = opt || {};
  if (STATUSES.indexOf(status) < 0) throw new HttpError(400, 'Tr\u1ea1ng th\u00e1i kh\u00f4ng h\u1ee3p l\u1ec7');
  if (status === 'noshow') throw new HttpError(400, 'D\u00f9ng n\u00fat \u201cKh\u00e1ch kh\u00f4ng \u0111\u1ebfn\u201d \u0111\u1ec3 ghi nh\u1eadn No-show');
  const b = findBooking(id);
  if (['hold', 'confirmed', 'checkedin', 'checkedout'].indexOf(status) >= 0 && !roomList(b).length) throw new HttpError(400, '\u0110\u1eb7t ph\u00f2ng n\u00e0y ch\u01b0a x\u1ebfp ph\u00f2ng. B\u1ea5m \u201cX\u1ebfp ph\u00f2ng & x\u00e1c nh\u1eadn\u201d \u0111\u1ec3 ch\u1ecdn c\u0103n/ph\u00f2ng tr\u01b0\u1edbc.');
  if (BLOCKING.indexOf(status) >= 0 && (!isBlocking(b))) {
    const busy = busyRooms(b.check_in, b.check_out, id), c = roomList(b).find(r => busy[r]);
    if (c) throw new HttpError(409, 'Kh\u00f4ng m\u1edf l\u1ea1i \u0111\u01b0\u1ee3c: ph\u00f2ng ' + ((getRoom(c) || {}).name || c) + (busy[c].block ? ' \u0111ang kh\u00f3a' : ' \u0111\u00e3 c\u00f3 \u0111\u1eb7t ph\u00f2ng ' + busy[c].code));
  }
  const from = b.status, t = today(), pol = getSetting('policy'), extraLog = {};
  if (ENDED.indexOf(b.status) >= 0 && BLOCKING.indexOf(status) >= 0) { b.cancel_fee = 0; b.cancel_note = ''; }
  if (status === 'checkedin' && b.status !== 'checkedin') {
    const issues = checkinIssues(b);
    if (issues.length && !opt.force) throw new HttpError(409, 'C\u1ea7n x\u00e1c nh\u1eadn tr\u01b0\u1edbc khi nh\u1eadn ph\u00f2ng', { needConfirm: true, issues });
    if (t < b.check_in) {
      const q = quote({ propertyId: b.property_id, mode: b.mode, roomIds: roomList(b), checkIn: t, checkOut: b.check_in, excludeId: id });
      if (q.conflicts.length) throw new HttpError(409, 'Kh\u00f4ng nh\u1eadn s\u1edbm \u0111\u01b0\u1ee3c: ' + conflictMsg(q.conflicts));
      extraLog.early = { from: b.check_in, to: t, add: q.total };
      b.check_in = t; b.total += q.total;
    }
    if (b.hold_until) b.hold_until = '';
  }
  if (status === 'checkedout' && t < b.check_out && t > b.check_in) {
    const n0 = nights(b.check_in, b.check_out), n1 = nights(b.check_in, t);
    extraLog.earlyOut = { from: b.check_out, to: t };
    if (opt.recalc) { const nt = Math.round(b.total * n1 / n0 / 1000) * 1000; extraLog.earlyOut.total = [b.total, nt]; b.total = nt; b.commission = calcCommission(b.source, nt); }
    b.check_out = t;
  }
  if (status === 'hold') b.hold_until = holdDeadline(opt.holdUntil || b.hold_until);
  else if (status !== 'checkedin') b.hold_until = '';
  b.status = status; b.updated_at = nowStr();
  if (status === 'cancelled' && !b.cancel_note) b.cancel_note = 'H\u1ee7y (gi\u1eef to\u00e0n b\u1ed9 ti\u1ec1n \u0111\u00e3 thu)';
  update('bookings', b);
  if (status === 'checkedout') all('rooms').filter(r => roomList(b).indexOf(r.id) >= 0).forEach(r => { r.hk_status = pol.inspectOnCheckout === false ? 'dirty' : 'inspect'; r.flag = ''; update('rooms', r); });
  log(user.username, 'doi-trang-thai', Object.assign({ code: b.code, from, to: status }, extraLog));
  return getBooking(id);
}
function ensurePaymentIds() {
  const rows = all('payments');
  let n = rows.reduce((m, o) => Math.max(m, o.id || 0), 0);
  rows.forEach(o => { let ch = false; if (!o.id) { o.id = ++n; ch = true; } if (!o.kind) { o.kind = o.amount < 0 ? 'hoan' : 'thu'; ch = true; } if (!o.status) { o.status = 'ok'; ch = true; } if (ch) update('payments', o); });
}
const payOk = p => !p.status || p.status === 'ok';
function addPayment(id, p, user) {
  let a = Math.round(Math.abs(+p.amount || 0));
  if (!a) throw new HttpError(400, 'Nh\u1eadp s\u1ed1 ti\u1ec1n');
  const b = findBooking(id), kind = p.kind === 'hoan' ? 'hoan' : 'thu';
  ensurePaymentIds();
  let status = 'ok';
  if (kind === 'hoan') {
    if (!String(p.note || '').trim()) throw new HttpError(400, 'Nh\u1eadp l\u00fd do ho\u00e0n ti\u1ec1n v\u00e0 t\u00e0i kho\u1ea3n nh\u1eadn');
    const refundable = all('payments').filter(x => x.booking_id === id && x.status !== 'huy').reduce((s, x) => s + x.amount, 0);
    if (a > refundable) throw new HttpError(400, 'S\u1ed1 ti\u1ec1n ho\u00e0n l\u1edbn h\u01a1n s\u1ed1 kh\u00e1ch \u0111\u00e3 n\u1ed9p (' + money(Math.max(0, refundable)) + ')');
    status = user.role === 'admin' ? 'ok' : 'cho-duyet';
  } else if (p.pending) status = 'cho-xac-minh';
  const row = insert('payments', { id: nextId('payments'), booking_id: id, code: b.code, amount: kind === 'hoan' ? -a : a, method: String(p.method || 'Chuy\u1ec3n kho\u1ea3n').slice(0, 40), note: String(p.note || '').slice(0, 200),
    created_by: user.username, created_at: nowStr(), kind, status, payer: String(p.payer || '').slice(0, 80), verified_by: status === 'ok' && kind === 'hoan' ? user.username : '', verified_at: status === 'ok' && kind === 'hoan' ? nowStr() : '' });
  syncPaid(b); b.updated_at = nowStr(); update('bookings', b);
  log(user.username, kind === 'hoan' ? 'hoan-tien' : 'thu-tien', { code: b.code, amount: a, method: p.method, status, payment: row.id });
  return getBooking(id);
}
function paymentAction(pid, action, body, user) {
  ensurePaymentIds();
  const p = all('payments').find(x => x.id === pid);
  if (!p) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y phi\u1ebfu thu');
  const b = findBooking(p.booking_id);
  if (action === 'verify') {
    if (p.status === 'cho-duyet' && user.role !== 'admin') throw new HttpError(403, 'Ch\u1ec9 qu\u1ea3n l\u00fd \u0111\u01b0\u1ee3c duy\u1ec7t phi\u1ebfu ho\u00e0n ti\u1ec1n');
    if (['cho-duyet', 'cho-xac-minh'].indexOf(p.status) < 0) throw new HttpError(400, 'Phi\u1ebfu n\u00e0y kh\u00f4ng \u1edf tr\u1ea1ng th\u00e1i ch\u1edd');
    p.status = body.ok === false ? 'huy' : 'ok';
    if (body.ok === false) p.note = (p.note ? p.note + ' \u00b7 ' : '') + (p.kind === 'hoan' ? 'Kh\u00f4ng duy\u1ec7t' : 'Kh\u00f4ng nh\u1eadn \u0111\u01b0\u1ee3c ti\u1ec1n') + (body.reason ? ': ' + String(body.reason).slice(0, 120) : '');
  } else if (action === 'void') {
    if (p.status === 'huy') throw new HttpError(400, 'Phi\u1ebfu \u0111\u00e3 h\u1ee7y');
    const reason = String(body.reason || '').trim();
    if (!reason) throw new HttpError(400, 'Nh\u1eadp l\u00fd do h\u1ee7y phi\u1ebfu');
    if (user.role !== 'admin' && (p.created_by !== user.username || String(p.created_at).slice(0, 10) !== today())) throw new HttpError(403, 'L\u1ec5 t\u00e2n ch\u1ec9 h\u1ee7y \u0111\u01b0\u1ee3c phi\u1ebfu do m\u00ecnh l\u1eadp trong ng\u00e0y. Phi\u1ebfu kh\u00e1c c\u1ea7n qu\u1ea3n l\u00fd h\u1ee7y.');
    p.status = 'huy'; p.note = (p.note ? p.note + ' \u00b7 ' : '') + 'H\u1ee7y phi\u1ebfu: ' + reason.slice(0, 160);
  } else throw new HttpError(400, 'Thao t\u00e1c kh\u00f4ng h\u1ee3p l\u1ec7');
  p.verified_by = user.username; p.verified_at = nowStr(); update('payments', p);
  syncPaid(b); b.updated_at = nowStr(); update('bookings', b);
  log(user.username, action === 'void' ? 'huy-phieu-thu' : 'xac-minh-phieu', { code: b.code, payment: p.id, amount: p.amount, status: p.status, reason: body.reason || '' });
  return getBooking(b.id);
}
function payIndex() {
  if (_cache.__pay) return _cache.__pay;
  const m = {};
  all('payments').forEach(p => { const x = m[p.booking_id] = m[p.booking_id] || { pending: 0, refundPending: 0 }; if (p.status === 'cho-xac-minh') x.pending += p.amount; if (p.status === 'cho-duyet') x.refundPending += -p.amount; });
  return (_cache.__pay = m);
}
function svcTotal(id) {
  if (!_cache.__svc) { const m = {}; all('usages').forEach(u => { m[u.booking_id] = (m[u.booking_id] || 0) + (u.amount || 0); }); _cache.__svc = m; }
  return _cache.__svc[id] || 0;
}
function shapeBooking(b, detail) {
  const o = {
    id: b.id, code: b.code, propertyId: b.property_id, mode: b.mode, checkIn: b.check_in, checkOut: b.check_out, rooms: roomList(b),
    guestName: b.guest_name, phone: b.phone, email: b.email, idNo: b.id_no, nationality: b.nationality, adults: b.adults, children: b.children,
    source: b.source, status: b.status, total: b.total, paid: b.paid, servicesTotal: svcTotal(b.id), note: b.note, otaRef: b.ota_ref,
    fromIcal: !!b.ical_feed_id || !!b.ota_uid, createdAt: b.created_at, createdBy: b.created_by, updatedAt: b.updated_at,
    reqQty: b.req_qty || 0, groupCode: b.group_code || '', assigned: roomList(b).length > 0,
    holdUntil: b.hold_until || '', holdExpired: holdExpired(b), discount: b.discount || 0, discountNote: b.discount_note || '', discountBy: b.discount_by || '',
    cancelFee: b.cancel_fee || 0, cancelNote: b.cancel_note || '', commission: b.commission || 0, collect: b.collect || 'hotel',
    invoice: { company: b.inv_company || '', tax: b.inv_tax || '', address: b.inv_address || '', email: b.inv_email || '' },
  };
  const pi = payIndex()[b.id] || { pending: 0, refundPending: 0 };
  o.paidPending = pi.pending; o.refundPending = pi.refundPending;
  if (ENDED.indexOf(b.status) >= 0) o.grandTotal = (b.cancel_fee || (b.cancel_note && b.cancel_note.indexOf('gi\u1eef to\u00e0n b\u1ed9') < 0)) ? (b.cancel_fee || 0) + o.servicesTotal : Math.max(o.paid, 0);
  else o.grandTotal = o.total + o.servicesTotal - o.discount;
  o.balance = Math.max(0, o.grandTotal - o.paid); o.overpaid = Math.max(0, o.paid - o.grandTotal);
  const dep = Math.round(o.total * (getSetting('deposit').pct || 0) / 100 / 1000) * 1000;
  o.depositDue = dep; o.depositShort = ['pending', 'hold', 'confirmed'].indexOf(b.status) >= 0 && o.collect !== 'ota' && o.paid < dep ? dep - Math.max(0, o.paid) : 0;
  o.settled = b.status === 'checkedout' && o.balance === 0 && o.overpaid === 0;
  o.capacity = capOf(b);
  if (detail) o.services = all('usages').filter(u => u.booking_id === b.id).map(u => ({ id: u.id, serviceId: u.service_id, group: u.group, name: u.name, unit: u.unit, qty: u.qty, price: u.price, amount: u.amount, date: u.use_date, note: u.note, createdBy: u.created_by }));
  if (detail && b.group_code) o.group = all('bookings').filter(x => x.group_code === b.group_code && x.id !== b.id).map(x => ({ id: x.id, code: x.code, propertyId: x.property_id, label: roomsLabel(x), status: x.status }));
  if (detail) {
    o.guests = all('guests').filter(g => g.booking_id === b.id).map(shapeGuest);
    o.payments = all('payments').filter(p => p.booking_id === b.id).map(p => ({ id: p.id, amount: p.amount, method: p.method, note: p.note, createdBy: p.created_by, createdAt: p.created_at, kind: p.kind || (p.amount < 0 ? 'hoan' : 'thu'), status: p.status || 'ok', payer: p.payer || '', verifiedBy: p.verified_by || '', verifiedAt: p.verified_at || '' }));
    o.moves = all('moves').filter(m => m.booking_id === b.id).map(m => ({ from: m.from_rooms, to: m.to_rooms, date: m.from_date, charge: m.charge, reason: m.reason, by: m.created_by, at: m.created_at }));
    o.issues = ['pending', 'hold', 'confirmed'].indexOf(b.status) >= 0 && roomList(b).length && b.check_in <= addDays(today(), 1) ? checkinIssues(b, true) : [];
    o.tickets = all('tickets').filter(k => k.booking_id === b.id).map(k => ({ id: k.id, kind: k.kind, title: k.title, status: k.status, fee: k.fee, at: k.created_at }));
  }
  return o;
}
function getBooking(id) { return shapeBooking(findBooking(id), true); }
function listBookings(f) {
  const q = noAccent(f.q || '').toLowerCase();
  let rows = all('bookings').filter(b => {
    if (isDate(f.from) && b.check_out < f.from) return false;
    if (isDate(f.to) && b.check_in > f.to) return false;
    if (f.status === 'active' && BLOCKING.indexOf(b.status) < 0) return false;
    if (STATUSES.indexOf(f.status) >= 0 && b.status !== f.status) return false;
    if (f.property && b.property_id !== f.property) return false;
    if (f.source && b.source !== f.source) return false;
    if (q && noAccent([b.code, b.guest_name, b.phone, b.ota_ref].join(' ')).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  rows.sort((a, b) => (a.check_in < b.check_in ? -1 : a.check_in > b.check_in ? 1 : a.id - b.id));
  return rows.slice(0, 2000).map(b => shapeBooking(b, false));
}

/* =====================================================================
 * 6. T\u1ea0M TR\u00da, B\u00c1O C\u00c1O
 * ===================================================================== */
function roomsLabel(b) {
  const rs = roomList(b);
  if (!rs.length) return 'Ch\u01b0a x\u1ebfp ' + (b.req_qty || 1) + (b.mode === 'whole' ? ' c\u0103n' : ' ph\u00f2ng');
  if (b.mode === 'whole') {
    const seen = {};
    const names = rs.map(r => (getRoom(r) || {}).unit_id).filter(u => u && !seen[u] && (seen[u] = 1)).map(u => (getUnit(u) || {}).name);
    return 'Nguy\u00ean c\u0103n ' + names.join(', ');
  }
  return rs.map(r => (getRoom(r) || { name: r }).name).join(', ');
}
function shapeGuest(g) { return { name: g.name, dob: g.dob, gender: g.gender, idType: g.id_type, idNo: g.id_no, nationality: g.nationality, address: g.address, phone: g.phone, role: g.role || '', roomId: g.room_id || '', purpose: g.purpose || '', email: g.email || '', visaType: g.visa_type || '', visaNo: g.visa_no || '', entryDate: g.entry_date || '', entryGate: g.entry_gate || '' }; }
/* Th\u00f4ng tin c\u00f2n thi\u1ebfu \u0111\u1ec3 khai b\u00e1o: kh\u00e1ch Vi\u1ec7t Nam (l\u01b0u tr\u00fa, VNeID/ASM) v\u00e0 kh\u00e1ch n\u01b0\u1edbc ngo\u00e0i (t\u1ea1m tr\u00fa, m\u1eabu NA17) */
function guestMissing(g) {
  const out = [], foreign = isForeign(g.nationality), child = g.role === 'Tr\u1ebb em';
  if (!g.dob) out.push('ng\u00e0y sinh');
  if (!g.gender) out.push('gi\u1edbi t\u00ednh');
  if (!g.nationality) out.push('qu\u1ed1c t\u1ecbch');
  if (foreign) {
    if (!g.idNo) out.push('s\u1ed1 h\u1ed9 chi\u1ebfu');
    if (!g.entryDate) out.push('ng\u00e0y nh\u1eadp c\u1ea3nh');
    if (!g.visaType) out.push('lo\u1ea1i th\u1ecb th\u1ef1c');
  } else {
    if (!g.idNo && !child) out.push('s\u1ed1 CCCD');
    if (!g.address) out.push('n\u01a1i th\u01b0\u1eddng tr\u00fa');
  }
  return out;
}
function tamtru(day) {
  if (!isDate(day)) throw new HttpError(400, 'Ng\u00e0y kh\u00f4ng h\u1ee3p l\u1ec7');
  const rows = [];
  all('bookings').filter(b => ['confirmed', 'checkedin', 'checkedout'].indexOf(b.status) >= 0 && b.check_in <= day && day < b.check_out)
    .sort((a, b) => (a.property_id + a.check_in < b.property_id + b.check_in ? -1 : 1))
    .forEach(b => {
      const gs = all('guests').filter(g => g.booking_id === b.id);
      const label = roomsLabel(b), prop = getProperty(b.property_id) || {};
      (gs.length ? gs : [{ name: b.guest_name, id_no: b.id_no, nationality: b.nationality, id_type: 'CCCD', role: 'Tr\u01b0\u1edfng \u0111o\u00e0n' }]).forEach(g => {
        const x = shapeGuest(g), rm = x.roomId ? getRoom(x.roomId) : null;
        rows.push(Object.assign(x, { bookingId: b.id, code: b.code, status: b.status, propertyId: b.property_id, property: prop.name, propertyAddress: prop.address || '', room: rm ? rm.name : label, checkIn: b.check_in, checkOut: b.check_out,
          phone: x.phone || b.phone || '', idType: x.idType || 'CCCD', purpose: x.purpose || 'Du l\u1ecbch', foreign: isForeign(x.nationality), missing: guestMissing(x), arrivedToday: b.check_in === day }));
      });
    });
  return rows;
}
function tamtruTable(day, kind) {
  const rows = tamtru(day).filter(x => !kind || (kind === 'nn' ? x.foreign : !x.foreign));
  if (kind === 'nn') return [['STT', 'H\u1ecd v\u00e0 t\u00ean', 'Gi\u1edbi t\u00ednh', 'Ng\u00e0y sinh', 'Qu\u1ed1c t\u1ecbch', 'S\u1ed1 h\u1ed9 chi\u1ebfu', 'Lo\u1ea1i th\u1ecb th\u1ef1c / gi\u1ea5y t\u1edd c\u01b0 tr\u00fa', 'S\u1ed1 th\u1ecb th\u1ef1c', 'Ng\u00e0y nh\u1eadp c\u1ea3nh', 'C\u1eeda kh\u1ea9u nh\u1eadp c\u1ea3nh', 'M\u1ee5c \u0111\u00edch', 'T\u1ea1m tr\u00fa t\u1eeb ng\u00e0y', '\u0110\u1ebfn ng\u00e0y', 'C\u01a1 s\u1edf l\u01b0u tr\u00fa', '\u0110\u1ecba ch\u1ec9 c\u01a1 s\u1edf', 'Ph\u00f2ng', '\u0110i\u1ec7n tho\u1ea1i', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng']]
    .concat(rows.map((x, i) => [i + 1, x.name, x.gender, fmtDate(x.dob), x.nationality, x.idNo, x.visaType, x.visaNo, fmtDate(x.entryDate), x.entryGate, x.purpose, fmtDate(x.checkIn), fmtDate(x.checkOut), x.property, x.propertyAddress, x.room, x.phone, x.code]));
  if (kind === 'vn') return [['STT', 'H\u1ecd v\u00e0 t\u00ean', 'Ng\u00e0y sinh', 'Gi\u1edbi t\u00ednh', 'S\u1ed1 \u0111\u1ecbnh danh / CCCD', 'Lo\u1ea1i gi\u1ea5y t\u1edd', 'Qu\u1ed1c t\u1ecbch', 'N\u01a1i th\u01b0\u1eddng tr\u00fa', 'S\u1ed1 \u0111i\u1ec7n tho\u1ea1i', 'L\u00fd do l\u01b0u tr\u00fa', 'L\u01b0u tr\u00fa t\u1eeb ng\u00e0y', '\u0110\u1ebfn ng\u00e0y', 'C\u01a1 s\u1edf l\u01b0u tr\u00fa', '\u0110\u1ecba ch\u1ec9 c\u01a1 s\u1edf', 'Ph\u00f2ng', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng']]
    .concat(rows.map((x, i) => [i + 1, x.name, fmtDate(x.dob), x.gender, x.idNo, x.idType, x.nationality, x.address, x.phone, x.purpose, fmtDate(x.checkIn), fmtDate(x.checkOut), x.property, x.propertyAddress, x.room, x.code]));
  return [['STT', 'H\u1ecd v\u00e0 t\u00ean', 'Ng\u00e0y sinh', 'Gi\u1edbi t\u00ednh', 'Lo\u1ea1i gi\u1ea5y t\u1edd', 'S\u1ed1 gi\u1ea5y t\u1edd', 'Qu\u1ed1c t\u1ecbch', '\u0110\u1ecba ch\u1ec9 th\u01b0\u1eddng tr\u00fa', 'S\u1ed1 \u0111i\u1ec7n tho\u1ea1i', 'C\u01a1 s\u1edf l\u01b0u tr\u00fa', '\u0110\u1ecba ch\u1ec9 c\u01a1 s\u1edf', 'Ph\u00f2ng', 'Ng\u00e0y \u0111\u1ebfn', 'Ng\u00e0y \u0111i', 'M\u00e3 \u0111\u1eb7t ph\u00f2ng']]
    .concat(rows.map((x, i) => [i + 1, x.name, fmtDate(x.dob), x.gender, x.idType, x.idNo, x.nationality, x.address, x.phone, x.property, x.propertyAddress, x.room, fmtDate(x.checkIn), fmtDate(x.checkOut), x.code]));
}
// Ghi danh s\u00e1ch t\u1ea1m tr\u00fa ra trang t\u00ednh "Xu\u1ea5t t\u1ea1m tr\u00fa" \u0111\u1ec3 t\u1ea3i v\u1ec1 Excel t\u1eeb Google Sheets
function tamtruToSheet(day, kind) {
  const name = kind === 'nn' ? 'Xu\u1ea5t t\u1ea1m tr\u00fa NN' : kind === 'vn' ? 'Xu\u1ea5t l\u01b0u tr\u00fa VN' : 'Xu\u1ea5t t\u1ea1m tr\u00fa';
  let sh = ss().getSheetByName(name);
  if (!sh) sh = ss().insertSheet(name);
  sh.clear();
  const t = tamtruTable(day, kind);
  sh.getRange(1, 1, 1, 3).setValues([[(kind === 'nn' ? 'Khai b\u00e1o t\u1ea1m tr\u00fa ng\u01b0\u1eddi n\u01b0\u1edbc ngo\u00e0i \u0111\u00eam ' : 'Danh s\u00e1ch kh\u00e1ch l\u01b0u tr\u00fa (Vi\u1ec7t Nam) \u0111\u00eam ') + fmtDate(day), '', '']]).setFontWeight('bold');
  const rg = sh.getRange(3, 1, t.length, t[0].length);
  rg.setNumberFormat('@');
  rg.setValues(t.map(r => r.map(String)));
  sh.getRange(3, 1, 1, t[0].length).setFontWeight('bold').setBackground('#d6ecec');
  return ss().getUrl() + '#gid=' + sh.getSheetId();
}
function report(month) {
  month = /^\d{4}-\d{2}$/.test(month || '') ? month : today().slice(0, 7);
  const y = +month.slice(0, 4), m = +month.slice(5, 7), dim = new Date(y, m, 0).getDate();
  const first = month + '-01', last = month + '-' + pad(dim);
  const days = Array.from({ length: dim }, (_, i) => month + '-' + pad(i + 1));
  const props = structure().properties;
  const per = {};
  props.forEach(p => { per[p.id] = { id: p.id, name: p.name, revenue: 0, roomNights: 0, bookings: 0, capacity: all('rooms').filter(r => r.property_id === p.id && Number(r.active) !== 0).length * dim }; });
  const daily = days.map(() => 0), bySource = {};
  let commission = 0, discounts = 0, cancelFees = 0;
  all('bookings').filter(b => ENDED.indexOf(b.status) >= 0 && (b.cancel_fee || 0) > 0 && b.check_in >= first && b.check_in <= last).forEach(b => {
    const i = days.indexOf(b.check_in);
    if (per[b.property_id]) per[b.property_id].revenue += b.cancel_fee; if (i >= 0) daily[i] += b.cancel_fee; bySource[b.source] = (bySource[b.source] || 0) + b.cancel_fee; cancelFees += b.cancel_fee;
  });
  all('bookings').filter(b => ENDED.indexOf(b.status) < 0 && b.check_in <= last && b.check_out > first).forEach(b => {
    const n = Math.max(1, nights(b.check_in, b.check_out)), pn = (b.total - (b.discount || 0)) / n, nr = roomList(b).length, cn = (b.commission || 0) / n, dn = (b.discount || 0) / n;
    let touched = false;
    days.forEach((d, i) => {
      if (b.check_in <= d && d < b.check_out && per[b.property_id]) { per[b.property_id].revenue += pn; per[b.property_id].roomNights += nr; daily[i] += pn; bySource[b.source] = (bySource[b.source] || 0) + pn; commission += cn; discounts += dn; touched = true; }
    });
    if (touched && per[b.property_id]) per[b.property_id].bookings++;
  });
  const pays = all('payments').filter(p => String(p.created_at).slice(0, 7) === month && payOk(p));
  const collected = pays.reduce((s, p) => s + p.amount, 0), refunded = -pays.filter(p => p.amount < 0).reduce((s, p) => s + p.amount, 0);
  const open = all('bookings').filter(b => ['confirmed', 'checkedin', 'checkedout'].indexOf(b.status) >= 0);
  const receivable = open.filter(b => b.collect !== 'ota').reduce((s, b) => s + Math.max(0, b.total + svcTotal(b.id) - (b.discount || 0) - b.paid), 0);
  const otaReceivable = open.filter(b => b.collect === 'ota').reduce((s, b) => s + Math.max(0, b.total - (b.discount || 0) - (b.commission || 0) - b.paid), 0);
  const pendingVerify = all('payments').filter(p => p.status === 'cho-xac-minh').reduce((s, p) => s + p.amount, 0);
  const svcByGroup = {};
  let svcSum = 0;
  all('usages').filter(u => String(u.use_date).slice(0, 7) === month).forEach(u => { svcByGroup[u.group || 'Kh\u00e1c'] = (svcByGroup[u.group || 'Kh\u00e1c'] || 0) + u.amount; svcSum += u.amount; });
  Object.keys(per).forEach(k => { per[k].revenue = Math.round(per[k].revenue); });
  return { month, days, daily: daily.map(Math.round), properties: props.map(p => per[p.id]), collected, receivable, otaReceivable, refunded, pendingVerify, commission: Math.round(commission), discounts: Math.round(discounts), cancelFees, services: { total: svcSum, byGroup: Object.keys(svcByGroup).map(k => ({ group: k, amount: svcByGroup[k] })).sort((a, c) => c.amount - a.amount) },
    bySource: Object.keys(bySource).map(k => ({ source: k, revenue: Math.round(bySource[k]) })).sort((a, b) => b.revenue - a.revenue) };
}

/* =====================================================================
 * 7. \u0110\u1ed2NG B\u1ed8 ICAL V\u1edaI BOOKING.COM / AGODA
 * ===================================================================== */
function resolveTarget(target) {
  const parts = String(target || '').split(':'), kind = parts[0], id = parts.slice(1).join(':');
  if (kind === 'unit') {
    const u = getUnit(id);
    if (!u) throw new HttpError(400, 'C\u0103n kh\u00f4ng t\u1ed3n t\u1ea1i');
    return { propertyId: u.property_id, mode: 'whole', unitIds: [id], roomIds: all('rooms').filter(r => r.unit_id === id && Number(r.active) !== 0).map(r => r.id), label: u.name };
  }
  if (kind === 'room') {
    const r = getRoom(id);
    if (!r) throw new HttpError(400, 'Ph\u00f2ng kh\u00f4ng t\u1ed3n t\u1ea1i');
    if (getProperty(r.property_id).kind === 'whole') throw new HttpError(400, 'C\u01a1 s\u1edf n\u00e0y ch\u1ec9 cho thu\u00ea nguy\u00ean c\u0103n, h\u00e3y ch\u1ecdn c\u1ea3 c\u0103n');
    return { propertyId: r.property_id, mode: 'room', unitIds: [], roomIds: [id], label: 'Ph\u00f2ng ' + r.name };
  }
  throw new HttpError(400, '\u0110\u00edch \u0111\u1ed3ng b\u1ed9 kh\u00f4ng h\u1ee3p l\u1ec7');
}
function parseICS(text) {
  const unfolded = String(text).replace(/\r?\n[ \t]/g, '');
  const events = [];
  unfolded.split('BEGIN:VEVENT').slice(1).forEach(chunk => {
    const body = chunk.split('END:VEVENT')[0];
    const get = k => { const m = body.match(new RegExp('^' + k + '(?:;[^:\\r\\n]*)?:(.*)$', 'm')); return m ? m[1].trim() : ''; };
    const d = s => (s && /^\d{8}/.test(s) ? s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8) : '');
    const checkIn = d(get('DTSTART')), checkOut = d(get('DTEND'));
    if (!isDate(checkIn) || !isDate(checkOut) || checkOut <= checkIn) return;
    events.push({ uid: get('UID') || checkIn + '_' + checkOut, summary: get('SUMMARY').replace(/\\,/g, ','), description: get('DESCRIPTION').replace(/\\n/g, '\n').replace(/\\,/g, ','), checkIn, checkOut });
  });
  return events;
}
function buildICS(target) {
  const t = resolveTarget(target), td = today();
  const stamp = Utilities.formatDate(new Date(), 'UTC', "yyyyMMdd'T'HHmmss'Z'");
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HuongDo PMS//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + t.label];
  all('bookings').filter(b => BLOCKING.indexOf(b.status) >= 0 && b.check_out >= td && roomList(b).some(r => t.roomIds.indexOf(r) >= 0)).forEach(b => {
    lines.push('BEGIN:VEVENT', 'UID:hd-' + b.id + '@huongdo-pms', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + b.check_in.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + b.check_out.replace(/-/g, ''), 'SUMMARY:Not available', 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
const SRC_LABEL = { booking: 'Booking.com', agoda: 'Agoda', traveloka: 'Traveloka', other: 'OTA' };
function applyEvents(feed, events) {
  const t = resolveTarget(feed.target), td = today(), res = { created: 0, updated: 0, cancelled: 0, conflicts: [] }, seen = {};
  events.filter(e => e.checkOut > td).forEach(ev => {
    seen[ev.uid] = 1;
    const ex = all('bookings').find(b => (feed.id ? b.ical_feed_id === feed.id : b.source === feed.source) && b.ota_uid === ev.uid);
    const ref = (ev.description.match(/\b\d{8,12}\b/) || ev.summary.match(/\b\d{8,12}\b/) || [''])[0];
    const isBlock = !ev.summary || /not available|closed|blocked|reserved/i.test(ev.summary);
    try {
      if (ex) {
        if (ex.status === 'cancelled') return;
        if (ex.check_in !== ev.checkIn || ex.check_out !== ev.checkOut) {
          const busy = busyRooms(ev.checkIn, ev.checkOut, ex.id), c = t.roomIds.find(r => busy[r]);
          if (c) throw new HttpError(409, 'tr\u00f9ng ' + busy[c].code);
          ex.check_in = ev.checkIn; ex.check_out = ev.checkOut; ex.updated_at = nowStr(); update('bookings', ex); res.updated++;
        }
      } else {
        createBooking({ propertyId: t.propertyId, mode: t.mode, unitIds: t.unitIds, roomIds: t.roomIds, checkIn: ev.checkIn, checkOut: ev.checkOut,
          guestName: isBlock ? 'Kh\u00e1ch ' + (SRC_LABEL[feed.source] || 'OTA') : ev.summary.slice(0, 100), source: feed.source, status: 'confirmed', total: 0,
          note: ('Nh\u1eadp t\u1ef1 \u0111\u1ed9ng t\u1eeb l\u1ecbch ' + (SRC_LABEL[feed.source] || 'OTA') + '. ' + ev.description).slice(0, 480), otaRef: ref, nationality: '' },
        { username: 'dong-bo-ical' }, { otaUid: ev.uid, feedId: feed.id || 0, status: 'confirmed' });
        res.created++;
      }
    } catch (e) { res.conflicts.push(ev.checkIn + ' \u2192 ' + ev.checkOut + ': ' + e.message); }
  });
  if (feed.id) {
    all('bookings').filter(b => b.ical_feed_id === feed.id && (b.status === 'pending' || b.status === 'confirmed') && b.check_in >= td && !seen[b.ota_uid]).forEach(b => {
      b.status = 'cancelled'; b.cancel_note = 'T\u1ef1 h\u1ee7y theo l\u1ecbch OTA'; b.note = (b.note || '') + ' [T\u1ef1 h\u1ee7y: ng\u00e0y \u0111\u00e3 b\u1ecb g\u1ee1 kh\u1ecfi l\u1ecbch OTA]'; b.updated_at = nowStr(); update('bookings', b); res.cancelled++;
    });
  }
  return res;
}
function syncFeed(feed) {
  let status;
  try {
    const r = UrlFetchApp.fetch(feed.url, { muteHttpExceptions: true, followRedirects: true, headers: { 'User-Agent': 'HuongDo-PMS/1.0 (ical sync)' } });
    if (r.getResponseCode() >= 400) throw new Error('OTA tr\u1ea3 v\u1ec1 m\u00e3 ' + r.getResponseCode());
    const text = r.getContentText('UTF-8');
    if (text.indexOf('BEGIN:VCALENDAR') < 0) throw new Error('Link kh\u00f4ng ph\u1ea3i l\u1ecbch iCal');
    const res = applyEvents(feed, parseICS(text));
    status = 'OK: +' + res.created + ' m\u1edbi, ' + res.updated + ' \u0111\u1ed5i ng\u00e0y, ' + res.cancelled + ' h\u1ee7y' + (res.conflicts.length ? '. Tr\u00f9ng l\u1ecbch: ' + res.conflicts.join('; ') : '');
    if (res.created || res.updated || res.cancelled || res.conflicts.length) log('dong-bo-ical', 'dong-bo', { feed: feed.id, status });
  } catch (e) { status = 'L\u1ed7i: ' + e.message; }
  feed.last_sync = nowStr(); feed.last_status = status.slice(0, 1000); update('feeds', feed);
  return status;
}

/** Ch\u1ea1y t\u1ef1 \u0111\u1ed9ng b\u1edfi trigger (c\u00e0i trong caiDatLanDau) */
function dongBoOTA() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try { resetCache(); AUTO_FLUSH = false; try { releaseExpiredHolds(); } catch (e) {} all('feeds').filter(f => Number(f.active) !== 0).forEach(syncFeed); flushAll(); } finally { AUTO_FLUSH = true; lock.releaseLock(); }
}

/** Sao l\u01b0u h\u1eb1ng ng\u00e0y: t\u1ea1o b\u1ea3n sao file Google Sheets v\u00e0o th\u01b0 m\u1ee5c "H\u01b0\u1eddng \u0110\u1ed7 \u2013 Sao l\u01b0u", gi\u1eef 30 b\u1ea3n */
function xoaPhienHetHan(username) {
  const p = PropertiesService.getScriptProperties(), all_ = p.getProperties();
  Object.keys(all_).forEach(k => { if (k.indexOf('rs_') !== 0) return; const parts = String(all_[k]).split('|'); if (+parts[1] < Date.now() || (username && parts[0] === username)) p.deleteProperty(k); });
}
function saoLuuHangNgay() {
  try { xoaPhienHetHan(); } catch (e) {}
  const file = DriveApp.getFileById(ss().getId());
  const it = DriveApp.getFoldersByName('H\u01b0\u1eddng \u0110\u1ed7 \u2013 Sao l\u01b0u');
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder('H\u01b0\u1eddng \u0110\u1ed7 \u2013 Sao l\u01b0u');
  file.makeCopy(file.getName() + ' \u2013 ' + today(), folder);
  const copies = [], files = folder.getFiles();
  while (files.hasNext()) copies.push(files.next());
  copies.sort((a, b) => b.getDateCreated() - a.getDateCreated()).slice(30).forEach(f => f.setTrashed(true));
}

/* =====================================================================
 * 8. B\u1ed8 \u0110\u1ecaNH TUY\u1ebeN API (giao di\u1ec7n g\u1ecdi qua google.script.run.rpc)
 * ===================================================================== */
const ROUTES = [];
function route(method, pattern, roles, fn) {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/\/:([a-zA-Z_]+)/g, (_, k) => { keys.push(k); return '/([^/]+)'; }) + '/?$');
  ROUTES.push({ method, re, keys, roles, fn });
}
/* PHIEN BAN: tang moi lan cap nhat code. Hien o goc duoi thanh menu, man hinh dang nhap, trang goi mon. */
const APP_VERSION = '2026.12.09.10';
/* \u0110\u1ecba ch\u1ec9 giao di\u1ec7n tr\u00ean GitHub Pages. Khi Apps Script ch\u1ec9 c\u00f2n file .gs (kh\u00f4ng c\u00f3 App, Khach, Menu, Web, Css), m\u1edf link /exec s\u1ebd chuy\u1ec3n sang \u0111\u00e2y. */
const GITHUB_PAGES = 'https://nhatgiang2004.github.io/hotel/';
const APP_BUILD = '09/12/2026';
function verCmp(a, b) {
  const x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}
/** Ghi nhan phien ban moi nhat tung chay (dung chung cho moi ban trien khai) de phat hien link /exec cu. */
function verInfo() {
  const pr = PropertiesService.getScriptProperties();
  let latest = pr.getProperty('APP_LATEST') || '', at = pr.getProperty('APP_LATEST_AT') || '';
  if (verCmp(APP_VERSION, latest) > 0) { latest = APP_VERSION; at = nowStr(); pr.setProperties({ APP_LATEST: latest, APP_LATEST_AT: at }); }
  let here = '', main = '';
  try { here = ScriptApp.getService().getUrl(); } catch (e) {}
  try { main = appUrl(); } catch (e) {}
  const norm = u => String(u || '').replace(/[/]u[/]\d+[/]/, '/').replace(/[/](dev|exec)$/, '');
  let accent = '', brand = {};
  try { const th = getSetting('theme'); accent = th.accent || ''; brand = { name: getSetting('business').name || '', logo: appLogo(), bg: th.loginBg || '' }; } catch (e) {}
  return { accent, brand, version: APP_VERSION, build: APP_BUILD, latest, latestAt: at, appUrl: main, isMain: !!here && norm(here) === norm(main), isDev: /[/]dev$/.test(here) };
}
/** Chay trong trinh soan thao de xem phien ban; dat lai moc "ban moi nhat" neu can quay ve ban cu. */
function xemPhienBan() { Logger.log(JSON.stringify(verInfo(), null, 2)); }
function datLaiPhienBan() { PropertiesService.getScriptProperties().setProperties({ APP_LATEST: APP_VERSION, APP_LATEST_AT: nowStr() }); Logger.log('Da dat ban moi nhat = ' + APP_VERSION); }
const STAFF = ['admin', 'staff'], ADMIN = ['admin'], ANY = [], PUBLIC = null;
const intId = p => { const n = parseInt(p.id, 10); if (!n) throw new HttpError(400, 'M\u00e3 kh\u00f4ng h\u1ee3p l\u1ec7'); return n; };

route('POST', '/api/login', PUBLIC, req => {
  const b = req.body || {}, un = String(b.username || '').trim().toLowerCase();
  throttle('login_' + un, 10, 600);
  const u = all('users').find(x => x.username === un && Number(x.active) !== 0);
  if (!u || !verifyPassword(b.password || '', u.pass_hash)) throw new HttpError(401, 'Sai t\u00ean \u0111\u0103ng nh\u1eadp ho\u1eb7c m\u1eadt kh\u1ea9u');
  const token = randomToken(40);
  CacheService.getScriptCache().put('s_' + token, u.username, SESSION_HOURS * 3600);
  if (b.remember) PropertiesService.getScriptProperties().setProperty('rs_' + token, u.username + '|' + (Date.now() + REMEMBER_DAYS * 864e5));
  log(u.username, 'dang-nhap', b.remember ? 'ghi nho' : '');
  return { token, user: { username: u.username, name: u.name, role: u.role } };
});
route('POST', '/api/logout', PUBLIC, req => { if (req.token) { CacheService.getScriptCache().remove('s_' + req.token); PropertiesService.getScriptProperties().deleteProperty('rs_' + req.token); } return { ok: true }; });
route('POST', '/api/me/password', ANY, req => {
  const b = req.body || {}, u = all('users').find(x => x.username === req.user.username);
  if (!verifyPassword(b.oldPassword || '', u.pass_hash)) throw new HttpError(400, 'M\u1eadt kh\u1ea9u c\u0169 kh\u00f4ng \u0111\u00fang');
  if (String(b.newPassword || '').length < 6) throw new HttpError(400, 'M\u1eadt kh\u1ea9u m\u1edbi c\u1ea7n \u00edt nh\u1ea5t 6 k\u00fd t\u1ef1');
  u.pass_hash = hashPassword(b.newPassword); update('users', u);
  return { ok: true };
});
route('GET', '/api/version', PUBLIC, req => verInfo());
route('GET', '/api/bootstrap', ANY, req => {
  const out = Object.assign({ ver: verInfo(), user: req.user, settings: allSettings(), banks: BANKS, roles: ROLES, today: today(), mode: 'apps-script',
    publicUrl: appUrl(), publicBooking: getSetting('features') ? getSetting('features').publicBooking !== false : true,
    sheetUrl: req.user.role === 'admin' ? ss().getUrl() : '', services: servicesList(), hkLabels: HK_LABEL, siteUrl: webSettings().siteUrl || '',
    blocks: all('blocks').filter(k => k.to >= addDays(today(), -45)).map(k => ({ id: k.id, roomId: k.room_id, from: k.from, to: k.to, reason: k.reason, by: k.created_by })),
    openTickets: all('tickets').filter(k => k.status === 'moi' || k.status === 'dang-xu-ly').length }, structure());
  if (req.user.role === 'admin') {
    const h = all('users').find(x => x.username === req.user.username).pass_hash, ck = 'dpw_' + String(h).slice(-24), c = CacheService.getScriptCache(), v = c.get(ck);
    out.defaultAdminPassword = v ? v === '1' : verifyPassword('admin123', h);
    if (!v) c.put(ck, out.defaultAdminPassword ? '1' : '0', 21600);
  }
  out.logoUrl = companyLogo();
  if (req.user.role === 'housekeeping' || req.user.role === 'kitchen') delete out.settings.bank;
  return out;
});
route('GET', '/api/bookings', ANY, req => ({ bookings: listBookings({ from: req.query.from, to: req.query.to, q: (req.query.q || '').trim(), status: req.query.status, property: req.query.property, source: req.query.source }) }));
route('GET', '/api/live', ANY, req => {
  const rooms = {}; all('rooms').forEach(r => { if (Number(r.active) !== 0) rooms[r.id] = { hk_status: r.hk_status || 'clean', flag: r.flag || '', cap: r.cap || 0 }; });
  return { bookings: listBookings({ from: req.query.from, to: req.query.to }), rooms, today: today(),
    blocks: all('blocks').filter(k => k.to >= addDays(today(), -45)).map(k => ({ id: k.id, roomId: k.room_id, from: k.from, to: k.to, reason: k.reason, by: k.created_by })),
    openTickets: all('tickets').filter(k => k.status === 'moi' || k.status === 'dang-xu-ly').length };
});
function withRc(req, out, id) { if ((req.body || {}).withReceipt) out.receipt = { html: receiptHtml(id, req.user), link: receiptLink(findBooking(id).code, req.user.username), paper: getSetting('receipt').paper || 'a5' }; return out; }
route('GET', '/api/bookings/:id', STAFF, req => ({ booking: getBooking(intId(req.params)) }));
route('POST', '/api/quote', STAFF, req => {
  const b = req.body || {}, q = quote({ propertyId: b.propertyId, mode: b.mode, roomIds: b.roomIds, unitIds: b.unitIds, checkIn: b.checkIn, checkOut: b.checkOut, excludeId: b.excludeId });
  return { total: q.total, perNight: q.perNight, conflicts: q.conflicts, mode: q.mode, rooms: q.rooms.map(x => x.id) };
});
route('GET', '/api/availability', ANY, req => {
  const q = req.query;
  if (!isDate(q.checkIn) || !isDate(q.checkOut) || q.checkOut <= q.checkIn) throw new HttpError(400, 'Ng\u00e0y kh\u00f4ng h\u1ee3p l\u1ec7');
  return { busy: busyRooms(q.checkIn, q.checkOut, parseInt(q.exclude, 10) || 0) };
});
route('POST', '/api/bookings', STAFF, req => { const bk = createBooking(req.body || {}, req.user); return { booking: bk, warning: unassignedWarning(bk.propertyId, bk.checkIn, bk.checkOut) }; });
route('PUT', '/api/bookings/:id', STAFF, req => { const bk = updateBooking(intId(req.params), req.body || {}, req.user); return { booking: bk, warning: unassignedWarning(bk.propertyId, bk.checkIn, bk.checkOut) }; });
route('POST', '/api/bookings/:id/status', STAFF, req => { const b = req.body || {}; return withRc(req, { booking: setStatus(intId(req.params), b.status, req.user, { force: !!b.force, recalc: !!b.recalc, holdUntil: b.holdUntil }) }, intId(req.params)); });
route('POST', '/api/bookings/:id/payments', STAFF, req => withRc(req, { booking: addPayment(intId(req.params), req.body || {}, req.user) }, intId(req.params)));
route('POST', '/api/payments/:id/verify', STAFF, req => ({ booking: paymentAction(intId(req.params), 'verify', req.body || {}, req.user) }));
route('POST', '/api/payments/:id/void', STAFF, req => ({ booking: paymentAction(intId(req.params), 'void', req.body || {}, req.user) }));
route('PUT', '/api/bookings/:id/guests', STAFF, req => {
  const b = findBooking(intId(req.params));
  setGuestsRaw(b, (req.body || {}).guests || []);
  log(req.user.username, 'cap-nhat-khach', { code: b.code });
  return { booking: getBooking(b.id) };
});
route('DELETE', '/api/bookings/:id', ADMIN, req => {
  const b = findBooking(intId(req.params));
  if (all('payments').some(p => p.booking_id === b.id && p.status !== 'huy' && p.amount)) throw new HttpError(409, '\u0110\u1eb7t ph\u00f2ng \u0111\u00e3 c\u00f3 phi\u1ebfu thu/ho\u00e0n ti\u1ec1n n\u00ean kh\u00f4ng \u0111\u01b0\u1ee3c x\u00f3a. H\u00e3y d\u00f9ng \u201cH\u1ee7y \u0111\u1eb7t ph\u00f2ng\u201d \u0111\u1ec3 gi\u1eef l\u1ecbch s\u1eed \u0111\u1ed1i so\u00e1t.');
  const reason = String((req.body || {}).reason || '').trim();
  if (!reason) throw new HttpError(400, 'Nh\u1eadp l\u00fd do x\u00f3a');
  const snap = Object.assign({}, b); delete snap._r;
  removeWhere('guests', g => g.booking_id === b.id);
  removeWhere('payments', p => p.booking_id === b.id);
  removeWhere('usages', u => u.booking_id === b.id);
  removeWhere('bookings', x => x.id === b.id);
  log(req.user.username, 'xoa-dat-phong', { code: b.code, reason, snapshot: snap });
  return { ok: true };
});
route('POST', '/api/rooms/:rid/hk', ANY, req => {
  const st = (req.body || {}).status;
  if (HK.indexOf(st) < 0) throw new HttpError(400, 'Tr\u1ea1ng th\u00e1i bu\u1ed3ng kh\u00f4ng h\u1ee3p l\u1ec7');
  const r = getRoom(req.params.rid);
  if (!r) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y ph\u00f2ng');
  r.hk_status = st; update('rooms', r);
  log(req.user.username, 'buong-phong', { room: r.id, st });
  return { ok: true };
});
function qrSvg(amount, info) {
  const bank = getSetting('bank');
  if (!bank.bin || !bank.acc) throw new HttpError(400, 'Ch\u01b0a c\u00e0i t\u00e0i kho\u1ea3n ng\u00e2n h\u00e0ng nh\u1eadn ti\u1ec1n');
  return qrToSVG(vietqrPayload(bank.bin, bank.acc, amount, info));
}
route('GET', '/api/qr.svg', STAFF, req => ({ svg: qrSvg(Math.max(0, Math.round(+req.query.amount || 0)), req.query.info || '') }));
route('GET', '/api/tamtru', STAFF, req => ({ rows: tamtru(req.query.date || today()) }));
route('GET', '/api/tamtru.csv', STAFF, req => { const d = req.query.date || today(), k = ['vn', 'nn'].indexOf(req.query.kind) >= 0 ? req.query.kind : ''; return { raw: toCSV(tamtruTable(d, k)), filename: (k === 'nn' ? 'tam-tru-nuoc-ngoai-' : k === 'vn' ? 'luu-tru-viet-nam-' : 'tam-tru-') + d + '.csv', type: 'text/csv' }; });
route('POST', '/api/tamtru/sheet', STAFF, req => { const b = req.body || {}, k = ['vn', 'nn'].indexOf(b.kind) >= 0 ? b.kind : ''; return { url: tamtruToSheet(b.date || today(), k) }; });
route('GET', '/api/reports', STAFF, req => report(req.query.month));
route('GET', '/api/reports/bookings.csv', STAFF, req => {
  const month = /^\d{4}-\d{2}$/.test(req.query.month || '') ? req.query.month : today().slice(0, 7);
  const rows = all('bookings').filter(b => b.check_in.slice(0, 7) === month || b.check_out.slice(0, 7) === month).sort((a, b) => (a.check_in < b.check_in ? -1 : 1));
  const csv = toCSV([['M\u00e3', 'C\u01a1 s\u1edf', 'H\u00ecnh th\u1ee9c', 'Ph\u00f2ng', 'Kh\u00e1ch', '\u0110i\u1ec7n tho\u1ea1i', 'Nh\u1eadn ph\u00f2ng', 'Tr\u1ea3 ph\u00f2ng', 'S\u1ed1 \u0111\u00eam', 'Ngu\u1ed3n', 'M\u00e3 OTA', 'Tr\u1ea1ng th\u00e1i', 'T\u1ed5ng ti\u1ec1n', 'Gi\u1ea3m gi\u00e1', 'Hoa h\u1ed3ng OTA', 'Ph\u00ed h\u1ee7y', '\u0110\u00e3 thu', 'C\u00f2n l\u1ea1i']]
    .concat(rows.map(b => [b.code, (getProperty(b.property_id) || {}).name, b.mode === 'whole' ? 'Nguy\u00ean c\u0103n' : 'Theo ph\u00f2ng', roomsLabel(b), b.guest_name, b.phone, fmtDate(b.check_in), fmtDate(b.check_out), nights(b.check_in, b.check_out), b.source, b.ota_ref, b.status, b.total, b.discount || 0, b.commission || 0, b.cancel_fee || 0, b.paid, (ENDED.indexOf(b.status) >= 0 ? (b.cancel_fee || 0) : b.total - (b.discount || 0)) - b.paid])));
  return { raw: csv, filename: 'dat-phong-' + month + '.csv', type: 'text/csv' };
});
route('PUT', '/api/settings', ADMIN, req => {
  const b = req.body || {};
  if (b.business) { const cur = getSetting('business'); ['name', 'phone', 'address', 'checkInTime', 'checkOutTime', 'iconUrl', 'appUrl'].forEach(k => { if (b.business[k] !== undefined) cur[k] = String(b.business[k]).trim().slice(0, 500); });
    if (cur.appUrl && !APP_URL_RE.test(cur.appUrl.replace(/[?#].*$/, ''))) throw new HttpError(400, 'Link \u1ee9ng d\u1ee5ng ph\u1ea3i c\u00f3 d\u1ea1ng https://script.google.com/macros/s/\u2026/exec');
    if (cur.appUrl) cur.appUrl = cur.appUrl.replace(/[?#].*$/, '').replace(/\/u\/\d+\//, '/');
    if (cur.iconUrl && !/^https:[/][/]\S+$/i.test(cur.iconUrl)) throw new HttpError(400, 'Link bi\u1ec3u t\u01b0\u1ee3ng ph\u1ea3i b\u1eaft \u0111\u1ea7u b\u1eb1ng https'); setSetting('business', cur); }
  if (b.pricing) {
    const seasons = (b.pricing.seasons || []).filter(s => isDate(s.from) && isDate(s.to) && s.to >= s.from).map(s => ({ name: String(s.name || '').slice(0, 60), from: s.from, to: s.to, pct: +s.pct || 0 }));
    setSetting('pricing', { weekendPct: +b.pricing.weekendPct || 0, weekendDays: (b.pricing.weekendDays || [5, 6]).map(Number).filter(n => n >= 0 && n <= 6), seasons });
  }
  if (b.theme) {
    const t = b.theme, cur = getSetting('theme');
    if (t.accent !== undefined) { if (!/^#[0-9a-f]{6}$/i.test(String(t.accent))) throw new HttpError(400, 'M\u00e0u ch\u1ee7 \u0111\u1ea1o kh\u00f4ng h\u1ee3p l\u1ec7'); cur.accent = String(t.accent).toLowerCase(); }
    ['logo', 'loginBg'].forEach(k => { if (t[k] !== undefined) { const raw = String(t[k] || '').trim(); const u = raw ? nhImg(raw) : ''; if (raw && !u) throw new HttpError(400, (k === 'logo' ? 'Link logo' : 'Link h\u00ecnh n\u1ec1n') + ' kh\u00f4ng h\u1ee3p l\u1ec7 (ph\u1ea3i b\u1eaft \u0111\u1ea7u b\u1eb1ng https)'); cur[k] = u; } });
    if (t.side !== undefined) cur.side = t.side === 'dark' ? 'dark' : 'light';
    if (t.dock !== undefined) cur.dock = Math.max(3, Math.min(5, Math.round(+t.dock) || 4));
    if (Array.isArray(t.dockItems)) cur.dockItems = t.dockItems.map(String).filter(x => /^[a-z-]{2,20}$/.test(x)).slice(0, 5);
    setSetting('theme', cur);
  }
  if (b.deposit) setSetting('deposit', { pct: Math.max(0, Math.min(100, +b.deposit.pct || 0)) });
  if (b.bank) {
    const nb = Object.assign(getSetting('bank'), b.bank), bin = String(nb.bin || '').replace(/\D/g, '');
    if (bin && bin.length !== 6) throw new HttpError(400, 'M\u00e3 BIN ng\u00e2n h\u00e0ng ph\u1ea3i g\u1ed3m 6 ch\u1eef s\u1ed1');
    setSetting('bank', { bin, acc: String(nb.acc || '').replace(/\s/g, '').slice(0, 30), name: noAccent(nb.name || '').toUpperCase().slice(0, 60) });
  }
  if (b.receipt) {
    const cur = getSetting('receipt'), r = b.receipt, t = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
    ['title', 'companyName', 'taxCode', 'hotline', 'email', 'website', 'signer', 'footer'].forEach(k => { if (r[k] !== undefined) cur[k] = t(r[k], 160); });
    if (r.note !== undefined) cur.note = t(r.note, 1000);
    if (r.paper !== undefined) cur.paper = r.paper === '80mm' ? '80mm' : r.paper === 'a4' ? 'a4' : 'a5';
    if (r.showQr !== undefined) cur.showQr = !!r.showQr;
    if (r.logo !== undefined) cur.logo = nhImg(r.logo);
    setSetting('receipt', cur);
  }
  if (b.features) setSetting('features', { publicBooking: !!b.features.publicBooking });
  if (b.policy) {
    const cur = getSetting('policy'), n = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
    const x = b.policy;
    if (x.holdHours !== undefined) cur.holdHours = n(x.holdHours, 1, 720);
    if (x.freeCancelDays !== undefined) cur.freeCancelDays = n(x.freeCancelDays, 0, 365);
    ['cancelFeePct', 'earlyPct', 'latePct', 'maxDiscountPct'].forEach(k => { if (x[k] !== undefined) cur[k] = n(x[k], 0, 100); });
    if (x.noshowNights !== undefined) cur.noshowNights = n(x.noshowNights, 0, 30);
    if (x.extraGuestFee !== undefined) cur.extraGuestFee = n(x.extraGuestFee, 0, 1e8);
    if (x.defaultCap !== undefined) cur.defaultCap = n(x.defaultCap, 1, 50);
    if (x.inspectOnCheckout !== undefined) cur.inspectOnCheckout = !!x.inspectOnCheckout;
    setSetting('policy', cur);
  }
  if (b.ota) { const cur = getSetting('ota'); OTA_SOURCES.forEach(k => { if (b.ota[k] !== undefined) cur[k] = Math.max(0, Math.min(60, +b.ota[k] || 0)); }); setSetting('ota', cur); }
  log(req.user.username, 'cai-dat', Object.keys(b).join(','));
  return { settings: allSettings(), logoUrl: companyLogo() };
});
route('PUT', '/api/prices', ADMIN, req => {
  const b = req.body || {}, units = b.units || {}, rooms = b.rooms || {};
  all('units').forEach(u => { if (units[u.id] !== undefined) { u.price_whole = Math.max(0, Math.round(+units[u.id] || 0)); update('units', u); } });
  all('rooms').forEach(r => { if (rooms[r.id] !== undefined) { r.price = Math.max(0, Math.round(+rooms[r.id] || 0)); update('rooms', r); } });
  log(req.user.username, 'bang-gia', '');
  return structure();
});
route('GET', '/api/users', ADMIN, () => ({ users: all('users').map(u => ({ id: u.id, username: u.username, name: u.name, role: u.role, active: Number(u.active) !== 0 ? 1 : 0, created_at: u.created_at })) }));
route('POST', '/api/users', ADMIN, req => {
  const b = req.body || {}, un = String(b.username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(un)) throw new HttpError(400, 'T\u00ean \u0111\u0103ng nh\u1eadp 3\u201330 k\u00fd t\u1ef1, ch\u1ec9 g\u1ed3m ch\u1eef kh\u00f4ng d\u1ea5u, s\u1ed1, d\u1ea5u ch\u1ea5m, g\u1ea1ch');
  if (String(b.password || '').length < 6) throw new HttpError(400, 'M\u1eadt kh\u1ea9u c\u1ea7n \u00edt nh\u1ea5t 6 k\u00fd t\u1ef1');
  if (!ROLES[b.role]) throw new HttpError(400, 'Vai tr\u00f2 kh\u00f4ng h\u1ee3p l\u1ec7');
  if (all('users').some(u => u.username === un)) throw new HttpError(409, 'T\u00ean \u0111\u0103ng nh\u1eadp \u0111\u00e3 t\u1ed3n t\u1ea1i');
  insert('users', { id: nextId('users'), username: un, name: String(b.name || un).slice(0, 80), role: b.role, pass_hash: hashPassword(b.password), active: 1, created_at: nowStr() });
  log(req.user.username, 'them-nhan-vien', un);
  return { ok: true };
});
route('PUT', '/api/users/:id', ADMIN, req => {
  const id = intId(req.params), b = req.body || {}, u = all('users').find(x => x.id === id);
  if (!u) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y nh\u00e2n vi\u00ean');
  if (u.username === req.user.username && (b.active === false || (b.role && b.role !== 'admin'))) throw new HttpError(400, 'Kh\u00f4ng th\u1ec3 t\u1ef1 kh\u00f3a ho\u1eb7c h\u1ea1 quy\u1ec1n t\u00e0i kho\u1ea3n \u0111ang d\u00f9ng');
  if (b.role && !ROLES[b.role]) throw new HttpError(400, 'Vai tr\u00f2 kh\u00f4ng h\u1ee3p l\u1ec7');
  if (b.password && String(b.password).length < 6) throw new HttpError(400, 'M\u1eadt kh\u1ea9u c\u1ea7n \u00edt nh\u1ea5t 6 k\u00fd t\u1ef1');
  if (b.name != null) u.name = String(b.name).slice(0, 80);
  if (b.role) u.role = b.role;
  if (b.active != null) u.active = b.active ? 1 : 0;
  if (b.password) u.pass_hash = hashPassword(b.password);
  if (b.password || b.active === false) { try { xoaPhienHetHan(u.username); } catch (e) {} }
  update('users', u);
  log(req.user.username, 'sua-nhan-vien', u.username);
  return { ok: true };
});
route('GET', '/api/logs', ADMIN, () => ({ logs: all('logs').slice(-300).reverse().map(l => ({ at: l.at, username: l.username, action: l.action, detail: l.detail })) }));
route('GET', '/api/ical', STAFF, () => {
  const token = icalToken(), base = appUrl(), s = structure(), targets = [];
  s.properties.forEach(p => s.units.filter(u => u.property_id === p.id).forEach(u => {
    targets.push({ target: 'unit:' + u.id, label: p.name + ' \u00b7 ' + u.name + ' (nguy\u00ean c\u0103n)', url: base + '?ical=unit-' + encodeURIComponent(u.id) + '&token=' + token });
    if (p.kind !== 'whole') s.rooms.filter(x => x.unit_id === u.id).forEach(x => targets.push({ target: 'room:' + x.id, label: p.name + ' \u00b7 Ph\u00f2ng ' + x.name, url: base + '?ical=room-' + encodeURIComponent(x.id) + '&token=' + token }));
  }));
  const feeds = all('feeds').map(f => { const o = Object.assign({}, f); delete o._r; return o; });
  return { feeds, targets, syncMinutes: Number(PropertiesService.getScriptProperties().getProperty('SYNC_MINUTES') || 0), mode: 'hosting', publicUrl: base };
});
route('POST', '/api/ical/feeds', STAFF, req => {
  const b = req.body || {};
  resolveTarget(b.target);
  if (OTA_SOURCES.indexOf(b.source) < 0) throw new HttpError(400, 'K\u00eanh kh\u00f4ng h\u1ee3p l\u1ec7');
  if (!/^https?:\/\/\S+$/i.test(String(b.url || ''))) throw new HttpError(400, 'Link l\u1ecbch ph\u1ea3i b\u1eaft \u0111\u1ea7u b\u1eb1ng http:// ho\u1eb7c https://');
  const f = insert('feeds', { id: nextId('feeds'), target: b.target, source: b.source, url: String(b.url).trim(), last_sync: '', last_status: '', active: 1 });
  log(req.user.username, 'them-lich-ota', { target: b.target, source: b.source });
  return { id: f.id };
});
route('DELETE', '/api/ical/feeds/:id', STAFF, req => { const id = intId(req.params); removeWhere('feeds', f => f.id === id); return { ok: true }; });
route('POST', '/api/ical/feeds/:id/sync', STAFF, req => {
  const id = intId(req.params), f = all('feeds').find(x => x.id === id);
  if (!f) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y l\u1ecbch');
  return { status: syncFeed(f) };
});
route('POST', '/api/ical/import', STAFF, req => {
  const b = req.body || {};
  if (String(b.text || '').indexOf('BEGIN:VCALENDAR') < 0) throw new HttpError(400, 'File kh\u00f4ng ph\u1ea3i l\u1ecbch iCal (.ics)');
  const res = applyEvents({ id: 0, target: b.target, source: OTA_SOURCES.indexOf(b.source) >= 0 ? b.source : 'other' }, parseICS(b.text));
  log(req.user.username, 'nhap-ics', res);
  return res;
});

/* ---------- C\u00f4ng khai: kh\u00e1ch t\u1ef1 \u0111\u1eb7t ---------- */
function publicOn() { const f = getSetting('features'); if (f && f.publicBooking === false) throw new HttpError(404, 'Ch\u1ee9c n\u0103ng \u0111\u1eb7t ph\u00f2ng tr\u1ef1c tuy\u1ebfn \u0111ang t\u1eaft'); }
route('GET', '/api/public/info', PUBLIC, () => {
  publicOn();
  const s = structure(), st = allSettings();
  return { business: st.business, depositPct: st.deposit.pct, hasBank: !!(st.bank.bin && st.bank.acc), today: today(), siteUrl: webSettings().siteUrl || '',
    properties: s.properties.filter(p => Number(p.active) !== 0 && Number(p.online) !== 0).map(p => ({ id: p.id, name: p.name, kind: p.kind, description: p.description, address: p.address, color: p.color,
      units: s.units.filter(u => u.property_id === p.id).map(u => ({ id: u.id, name: u.name, priceWhole: u.price_whole, rooms: s.rooms.filter(x => x.unit_id === u.id).map(x => ({ id: x.id, name: x.name, price: x.price, cap: roomCap(x) })) })) })) };
});

/* ---------- Gi\u1eef ch\u1ed7 theo s\u1ed1 l\u01b0\u1ee3ng cho y\u00eau c\u1ea7u \u0111\u1eb7t online ch\u01b0a x\u1ebfp ph\u00f2ng ---------- */
function capacityNights(prop, checkIn, checkOut, excludeId) {
  const rooms = all('rooms').filter(r => r.property_id === prop.id && Number(r.active) !== 0);
  const unitRooms = {};
  rooms.forEach(r => { (unitRooms[r.unit_id] = unitRooms[r.unit_id] || []).push(r.id); });
  const units = all('units').filter(u => u.property_id === prop.id && unitRooms[u.id]);
  const bks = all('bookings').filter(b => b.property_id === prop.id && isBlocking(b) && b.id !== excludeId && b.check_in < checkOut && checkIn < b.check_out);
  const roomSet = {}; rooms.forEach(r => { roomSet[r.id] = 1; });
  const bls = blocksOn(checkIn, checkOut).filter(k => roomSet[k.room_id]);
  const out = [];
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) {
    const busy = {}; let W = 0, Rq = 0;
    bls.forEach(k => { if (k.from <= d && d < k.to) busy[k.room_id] = 1; });
    bks.forEach(b => {
      if (!(b.check_in <= d && d < b.check_out)) return;
      const rl = roomList(b);
      if (rl.length) rl.forEach(r => { busy[r] = 1; });
      else if (b.mode === 'whole') W += b.req_qty || 1; else Rq += b.req_qty || 1;
    });
    const freeUnits = units.filter(u => unitRooms[u.id].every(r => !busy[r])).map(u => unitRooms[u.id].length).sort((a, c) => a - c);
    out.push({ date: d, freeUnits, freeRooms: rooms.filter(r => !busy[r.id]).length, W, Rq });
  }
  return out;
}
function capacityFits(prop, nights, addW, addR) {
  return nights.every(n => {
    const W = n.W + addW, Rq = n.Rq + addR;
    if (prop.kind === 'whole') return W <= n.freeUnits.length;
    if (prop.kind === 'room') return Rq <= n.freeRooms;
    if (W > n.freeUnits.length) return false;
    const used = n.freeUnits.slice(0, W).reduce((s, x) => s + x, 0);
    return Rq <= n.freeRooms - used;
  });
}
function capacityLeft(prop, nights) {
  let w = 0, r = 0;
  if (prop.kind !== 'room') while (w < 60 && capacityFits(prop, nights, w + 1, 0)) w++;
  if (prop.kind !== 'whole') while (r < 300 && capacityFits(prop, nights, 0, r + 1)) r++;
  return { units: w, rooms: r };
}
function estimatePrice(prop, mode, qty, checkIn, checkOut) {
  const pricing = getSetting('pricing');
  const prices = mode === 'whole'
    ? all('units').filter(u => u.property_id === prop.id && all('rooms').some(r => r.unit_id === u.id && Number(r.active) !== 0)).map(u => u.price_whole || 0)
    : all('rooms').filter(r => r.property_id === prop.id && Number(r.active) !== 0).map(r => r.price || 0);
  const pos = prices.filter(x => x > 0);
  const base = pos.length ? Math.min.apply(null, pos) : 0;
  let total = 0;
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) total += Math.round(base * qty * nightFactor(d, pricing) / 1000) * 1000;
  return total;
}
/* C\u1ea3nh b\u00e1o khi nh\u00e2n vi\u00ean x\u1ebfp/\u0111\u1eb7t ph\u00f2ng l\u00e0m thi\u1ebfu ch\u1ed7 cho y\u00eau c\u1ea7u online \u0111ang ch\u1edd */
function unassignedWarning(propertyId, checkIn, checkOut) {
  const p = getProperty(propertyId);
  if (!p) return '';
  const has = all('bookings').some(b => b.property_id === p.id && isBlocking(b) && !roomList(b).length && b.check_in < checkOut && checkIn < b.check_out);
  if (!has) return '';
  return capacityFits(p, capacityNights(p, checkIn, checkOut, 0), 0, 0) ? '' : 'L\u01b0u \u00fd: ' + p.name + ' kh\u00f4ng c\u00f2n \u0111\u1ee7 ch\u1ed7 cho c\u00e1c y\u00eau c\u1ea7u \u0111\u1eb7t online ch\u01b0a x\u1ebfp ph\u00f2ng trong kho\u1ea3ng ng\u00e0y n\u00e0y. H\u00e3y ki\u1ec3m tra m\u1ee5c Ch\u1edd x\u00e1c nh\u1eadn v\u00e0 li\u00ean h\u1ec7 kh\u00e1ch.';
}
function parseLines(b) {
  let lines = Array.isArray(b.lines) && b.lines.length ? b.lines : [{ propertyId: b.propertyId, mode: b.mode, qty: b.qty }];
  if (lines.length > 10) throw new HttpError(400, 'T\u1ed1i \u0111a 10 d\u00f2ng trong m\u1ed9t y\u00eau c\u1ea7u');
  if (!isDate(b.checkIn) || !isDate(b.checkOut) || b.checkOut <= b.checkIn || b.checkIn < today()) throw new HttpError(400, 'Ng\u00e0y nh\u1eadn/tr\u1ea3 ph\u00f2ng kh\u00f4ng h\u1ee3p l\u1ec7');
  if (nights(b.checkIn, b.checkOut) > 30) throw new HttpError(400, '\u0110\u1eb7t tr\u1ef1c tuy\u1ebfn t\u1ed1i \u0111a 30 \u0111\u00eam, vui l\u00f2ng g\u1ecdi tr\u1ef1c ti\u1ebfp');
  return lines.map(l => {
    const p = getProperty(l.propertyId);
    if (!p || Number(p.active) === 0 || Number(p.online) === 0) throw new HttpError(400, 'C\u01a1 s\u1edf kh\u00f4ng nh\u1eadn \u0111\u1eb7t tr\u1ef1c tuy\u1ebfn');
    const mode = p.kind === 'whole' ? 'whole' : p.kind === 'room' ? 'room' : (l.mode === 'whole' ? 'whole' : 'room');
    return { p, mode, qty: Math.max(1, Math.min(60, parseInt(l.qty, 10) || 1)) };
  });
}
function evaluateLines(lines, checkIn, checkOut) {
  const byProp = {};
  lines.forEach(l => { const k = l.p.id; byProp[k] = byProp[k] || { p: l.p, W: 0, R: 0 }; if (l.mode === 'whole') byProp[k].W += l.qty; else byProp[k].R += l.qty; });
  const info = {};
  Object.keys(byProp).forEach(k => {
    const x = byProp[k], n = capacityNights(x.p, checkIn, checkOut, 0);
    info[k] = { ok: capacityFits(x.p, n, x.W, x.R), left: capacityLeft(x.p, n) };
  });
  return lines.map(l => ({ propertyId: l.p.id, mode: l.mode, qty: l.qty, ok: info[l.p.id].ok, available: l.mode === 'whole' ? info[l.p.id].left.units : info[l.p.id].left.rooms, total: estimatePrice(l.p, l.mode, l.qty, checkIn, checkOut) }));
}
function publicPick(propertyId, mode, checkIn, checkOut, qty) {
  let p = getProperty(propertyId);
  if (p && (Number(p.active) === 0 || Number(p.online) === 0)) p = null;
  if (!p) throw new HttpError(400, 'C\u01a1 s\u1edf kh\u00f4ng t\u1ed3n t\u1ea1i');
  if (!isDate(checkIn) || !isDate(checkOut) || checkOut <= checkIn || checkIn < today()) throw new HttpError(400, 'Ng\u00e0y nh\u1eadn/tr\u1ea3 ph\u00f2ng kh\u00f4ng h\u1ee3p l\u1ec7');
  if (nights(checkIn, checkOut) > 30) throw new HttpError(400, '\u0110\u1eb7t tr\u1ef1c tuy\u1ebfn t\u1ed1i \u0111a 30 \u0111\u00eam, vui l\u00f2ng g\u1ecdi tr\u1ef1c ti\u1ebfp');
  if (p.kind === 'whole') mode = 'whole'; if (p.kind === 'room') mode = 'room';
  const busy = busyRooms(checkIn, checkOut), s = structure();
  if (mode === 'whole') {
    const units = s.units.filter(u => u.property_id === p.id && s.rooms.filter(x => x.unit_id === u.id).every(x => !busy[x.id]));
    return { mode, available: units.length, unitIds: units.slice(0, qty).map(u => u.id), roomIds: [] };
  }
  const rooms = s.rooms.filter(x => x.property_id === p.id && !busy[x.id]);
  return { mode, available: rooms.length, unitIds: [], roomIds: rooms.slice(0, qty).map(x => x.id) };
}
route('POST', '/api/public/availability', PUBLIC, req => {
  publicOn();
  const b = req.body || {};
  const res = evaluateLines(parseLines(b), b.checkIn, b.checkOut);
  const okAll = res.every(x => x.ok);
  let alternatives = [];
  if (!okAll) {
    const used = {}; res.forEach(x => { used[x.propertyId] = 1; });
    alternatives = all('properties').filter(p => !used[p.id] && Number(p.active) !== 0 && Number(p.online) !== 0).map(p => ({ p, left: capacityLeft(p, capacityNights(p, b.checkIn, b.checkOut, 0)) }))
      .filter(x => x.left.units > 0 || x.left.rooms > 0).map(x => ({ propertyId: x.p.id, name: x.p.name, kind: x.p.kind, units: x.left.units, rooms: x.left.rooms }));
  }
  return { lines: res, total: res.reduce((s, x) => s + x.total, 0), ok: okAll, mode: res[0].mode, available: res[0].available, alternatives };
});
function publicToken(code) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(code, icalToken())).slice(0, 16); }
route('POST', '/api/public/book', PUBLIC, req => {
  publicOn();
  const b = req.body || {};
  if (b.website) throw new HttpError(400, 'Y\u00eau c\u1ea7u kh\u00f4ng h\u1ee3p l\u1ec7');
  const name = String(b.guestName || '').trim(), phone = String(b.phone || '').replace(/[^\d+]/g, '');
  if (name.length < 2) throw new HttpError(400, 'Vui l\u00f2ng nh\u1eadp h\u1ecd t\u00ean');
  if (phone.length < 9) throw new HttpError(400, 'Vui l\u00f2ng nh\u1eadp s\u1ed1 \u0111i\u1ec7n tho\u1ea1i h\u1ee3p l\u1ec7');
  throttle('pb_phone_' + phone, 3, 3600);
  throttle('pb_all', 40, 3600);
  const lines = parseLines(b), ev = evaluateLines(lines, b.checkIn, b.checkOut);
  const bad = ev.find(x => !x.ok);
  if (bad) throw new HttpError(409, 'R\u1ea5t ti\u1ebfc, ' + getProperty(bad.propertyId).name + ' kh\u00f4ng c\u00f2n \u0111\u1ee7 ' + (bad.mode === 'whole' ? 'c\u0103n' : 'ph\u00f2ng') + ' tr\u1ed1ng trong kho\u1ea3ng ng\u00e0y n\u00e0y. Vui l\u00f2ng ch\u1ecdn l\u1ea1i.');
  const c = cleanInput({ guestName: name, phone, email: b.email, adults: b.adults, children: b.children, note: b.note, source: 'online', status: 'pending' });
  const now = nowStr(), created = [];
  let group = '';
  ev.forEach((x, i) => {
    let code = genCode();
    while (all('bookings').some(y => y.code === code)) code = genCode();
    if (!group) group = code;
    const bk = Object.assign({ id: nextId('bookings'), code, property_id: x.propertyId, mode: x.mode, rooms: '', req_qty: x.qty, check_in: b.checkIn, check_out: b.checkOut,
      total: x.total, paid: 0, ota_uid: '', ical_feed_id: 0, created_by: 'khach-online', created_at: now, updated_at: now, group_code: ev.length > 1 ? group : '' }, c, { status: 'pending', source: 'online' });
    insert('bookings', bk);
    insert('guests', { booking_id: bk.id, name: c.guest_name, dob: '', gender: '', id_type: 'CCCD', id_no: '', nationality: c.nationality, address: '', phone: c.phone });
    created.push({ code, propertyId: x.propertyId, propertyName: getProperty(x.propertyId).name, mode: x.mode, qty: x.qty, total: x.total });
  });
  log('khach-online', 'yeu-cau-dat-phong', { group, lines: created.map(x => x.code + ':' + x.qty) });
  const total = created.reduce((s, x) => s + x.total, 0);
  const deposit = Math.round(total * getSetting('deposit').pct / 100 / 1000) * 1000;
  return { code: group, groupCode: group, lines: created, total, deposit, checkIn: b.checkIn, checkOut: b.checkOut, token: publicToken(group) };
});
route('GET', '/api/public/qr.svg', PUBLIC, req => {
  publicOn();
  const code = req.query.code;
  if (!code || req.query.t !== publicToken(code)) throw new HttpError(403, 'M\u00e3 kh\u00f4ng h\u1ee3p l\u1ec7');
  const bs = all('bookings').filter(x => x.code === code || x.group_code === code);
  if (!bs.length) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y \u0111\u1eb7t ph\u00f2ng');
  const tot = bs.reduce((s, x) => s + x.total, 0), paid = bs.reduce((s, x) => s + x.paid, 0);
  const dep = Math.round(tot * getSetting('deposit').pct / 100 / 1000) * 1000;
  return { svg: qrSvg(Math.max(0, dep - paid), code) };
});
route('GET', '/api/public/bank', PUBLIC, () => {
  publicOn();
  const b = getSetting('bank');
  return { bankName: (BANKS.find(x => x[0] === b.bin) || ['', ''])[1], acc: b.acc, name: b.name };
});

route('POST', '/api/units/:uid/hk', ANY, req => {
  const st = (req.body || {}).status;
  if (HK.indexOf(st) < 0) throw new HttpError(400, 'Tr\u1ea1ng th\u00e1i bu\u1ed3ng kh\u00f4ng h\u1ee3p l\u1ec7');
  const u = getUnit(req.params.uid);
  if (!u) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y c\u0103n');
  all('rooms').filter(r => r.unit_id === u.id && Number(r.active) !== 0).forEach(r => { r.hk_status = st; update('rooms', r); });
  log(req.user.username, 'buong-phong', { unit: u.id, st });
  return { ok: true };
});

route('PUT', '/api/names', ADMIN, req => {
  const b = req.body || {}, n = 0;
  const clean = (v, max) => String(v == null ? '' : v).trim().replace(/\s+/g, ' ').slice(0, max);
  const apply = (table, map, max, label) => {
    Object.keys(map || {}).forEach(id => {
      const o = all(table).find(x => x.id === id);
      if (!o) return;
      const v = clean(map[id], max);
      if (!v) throw new HttpError(400, label + ' kh\u00f4ng \u0111\u01b0\u1ee3c \u0111\u1ec3 tr\u1ed1ng');
      if (o.name !== v) { o.name = v; update(table, o); }
    });
  };
  const roomsByUnit = {};
  Object.keys(b.rooms || {}).forEach(id => { const r = getRoom(id); if (r) (roomsByUnit[r.unit_id] = roomsByUnit[r.unit_id] || []).push(clean(b.rooms[id], 20).toLowerCase()); });
  Object.keys(roomsByUnit).forEach(u => { const l = roomsByUnit[u]; if (new Set(l).size !== l.length) throw new HttpError(400, 'Hai ph\u00f2ng trong c\u00f9ng m\u1ed9t c\u0103n kh\u00f4ng \u0111\u01b0\u1ee3c tr\u00f9ng t\u00ean'); });
  apply('properties', b.properties, 60, 'T\u00ean c\u01a1 s\u1edf');
  Object.keys(b.addresses || {}).forEach(id => { const p = all('properties').find(x => x.id === id); if (!p) return; const v = clean(b.addresses[id], 200); if (p.address !== v) { p.address = v; update('properties', p); } });
  apply('units', b.units, 40, 'T\u00ean c\u0103n');
  apply('rooms', b.rooms, 20, 'T\u00ean ph\u00f2ng');
  log(req.user.username, 'doi-ten', '');
  return structure();
});

route('POST', '/api/layout', ADMIN, req => {
  const b = req.body || {}, p = getProperty(b.propertyId);
  if (!p || p.kind !== 'room') throw new HttpError(400, 'Ch\u1ec9 \u00e1p d\u1ee5ng cho c\u01a1 s\u1edf thu\u00ea theo ph\u00f2ng');
  const int = (v, lo, hi, label) => { const n = parseInt(v, 10); if (!(n >= lo && n <= hi)) throw new HttpError(400, label + ' ph\u1ea3i t\u1eeb ' + lo + ' \u0111\u1ebfn ' + hi); return n; };
  const floors = int(b.floors, 1, 40, 'S\u1ed1 t\u1ea7ng'), per = int(b.perFloor, 1, 60, 'S\u1ed1 ph\u00f2ng m\u1ed7i t\u1ea7ng'), start = int(b.startFloor, 0, 60, 'T\u1ea7ng b\u1eaft \u0111\u1ea7u');
  if (start + floors - 1 > 99) throw new HttpError(400, 'T\u1ea7ng cao nh\u1ea5t kh\u00f4ng \u0111\u01b0\u1ee3c qu\u00e1 99');
  const curRooms = all('rooms').filter(r => r.property_id === p.id);
  const price = b.price !== undefined && b.price !== '' ? Math.max(0, Math.round(+b.price || 0)) : ((curRooms.find(r => Number(r.active) !== 0) || {}).price || 0);
  const want = [], wantSet = {};
  for (let f = start; f < start + floors; f++) for (let n = 1; n <= per; n++) { const num = f * 100 + n; const id = p.id + '-' + num; want.push({ id, f, n, num }); wantSet[id] = 1; }
  const remove = curRooms.filter(r => Number(r.active) !== 0 && !wantSet[r.id]);
  const td = today();
  const blocked = remove.filter(r => all('bookings').some(bk => isBlocking(bk) && bk.check_out > td && roomList(bk).indexOf(r.id) >= 0));
  if (blocked.length) throw new HttpError(409, 'Kh\u00f4ng b\u1ecf \u0111\u01b0\u1ee3c ph\u00f2ng ' + blocked.map(r => r.name).join(', ') + ' v\u00ec \u0111ang c\u00f3 \u0111\u1eb7t ph\u00f2ng s\u1eafp t\u1edbi. H\u00e3y chuy\u1ec3n ph\u00f2ng ho\u1eb7c h\u1ee7y c\u00e1c \u0111\u1eb7t ph\u00f2ng \u0111\u00f3 tr\u01b0\u1edbc.');
  const byId = {}; curRooms.forEach(r => { byId[r.id] = r; });
  const add = want.filter(w => !byId[w.id] || Number(byId[w.id].active) === 0);
  if (b.dryRun) return { total: want.length, add: add.map(w => String(w.num)), remove: remove.map(r => r.name), floors, per, start, price };
  const units = {}; all('units').filter(u => u.property_id === p.id).forEach(u => { units[u.id] = u; });
  const newUnits = [], newRooms = [];
  for (let f = start; f < start + floors; f++) {
    const uid = p.id + '-t' + f;
    if (units[uid]) { if (units[uid].sort !== f) { units[uid].sort = f; update('units', units[uid]); } }
    else newUnits.push({ id: uid, property_id: p.id, name: 'T\u1ea7ng ' + f, price_whole: 0, sort: f });
  }
  insertMany('units', newUnits);
  want.forEach(w => {
    const uid = p.id + '-t' + w.f, r = byId[w.id];
    if (r) { if (Number(r.active) === 0 || r.unit_id !== uid || r.sort !== w.n) { r.active = 1; r.unit_id = uid; r.sort = w.n; update('rooms', r); } }
    else newRooms.push({ id: w.id, unit_id: uid, property_id: p.id, name: String(w.num), price, hk_status: 'clean', active: 1, sort: w.n });
  });
  insertMany('rooms', newRooms);
  remove.forEach(r => { r.active = 0; update('rooms', r); });
  p.description = (floors * per) + ' ph\u00f2ng (' + floors + ' t\u1ea7ng \u00d7 ' + per + ' ph\u00f2ng), \u0111\u1eb7t theo ph\u00f2ng'; update('properties', p);
  log(req.user.username, 'cau-hinh-tang', { property: p.id, floors, per, start, added: add.length, removed: remove.length });
  return structure();
});

route('PUT', '/api/properties/visibility', ADMIN, req => {
  const m = (req.body || {}).props || {};
  const props = all('properties');
  const next = props.map(p => (m[p.id] ? { id: p.id, active: m[p.id].active ? 1 : 0, online: m[p.id].online ? 1 : 0 } : { id: p.id, active: Number(p.active) !== 0 ? 1 : 0, online: Number(p.online) !== 0 ? 1 : 0 }));
  if (!next.some(x => x.active)) throw new HttpError(400, 'Ph\u1ea3i \u0111\u1ec3 hi\u1ec7n \u00edt nh\u1ea5t m\u1ed9t c\u01a1 s\u1edf');
  next.forEach(x => {
    const p = props.find(y => y.id === x.id);
    if (Number(p.active) !== x.active || Number(p.online) !== x.online) { p.active = x.active; p.online = x.online; update('properties', p); }
  });
  log(req.user.username, 'an-hien-co-so', next);
  return structure();
});
route('POST', '/api/bookings/:id/assign', STAFF, req => {
  const id = intId(req.params), b = findBooking(id), body = req.body || {};
  if (['cancelled', 'checkedout'].indexOf(b.status) >= 0) throw new HttpError(400, '\u0110\u1eb7t ph\u00f2ng \u0111\u00e3 h\u1ee7y ho\u1eb7c \u0111\u00e3 tr\u1ea3 ph\u00f2ng, kh\u00f4ng ph\u00e2n ph\u00f2ng \u0111\u01b0\u1ee3c');
  const before = roomList(b);
  const q = quote({ propertyId: b.property_id, mode: b.mode, unitIds: body.unitIds, roomIds: body.roomIds, checkIn: b.check_in, checkOut: b.check_out, excludeId: id });
  if (q.conflicts.length) throw new HttpError(409, conflictMsg(q.conflicts) + '. Vui l\u00f2ng ch\u1ecdn c\u0103n/ph\u00f2ng kh\u00e1c.');
  const unitsOfList = list => { const s = {}; list.forEach(r => { const rm = all('rooms').find(x => x.id === r); if (rm) s[rm.unit_id] = 1; }); return Object.keys(s).length; };
  const oldCount = !before.length ? (b.req_qty || 1) : b.mode === 'whole' ? unitsOfList(before) : before.length;
  const newCount = q.mode === 'whole' ? q.units.length : q.rooms.length;
  if (newCount !== oldCount) b.total = q.total;
  b.rooms = q.rooms.map(r => r.id).join(',');
  const from = b.status;
  if (body.confirm && b.status === 'pending') b.status = 'confirmed';
  b.updated_at = nowStr();
  update('bookings', b);
  log(req.user.username, body.confirm ? 'xac-nhan-phan-phong' : 'doi-phong', { code: b.code, from: before.join(','), to: b.rooms, status: from + '>' + b.status });
  return withRc(req, { booking: getBooking(id), warning: unassignedWarning(b.property_id, b.check_in, b.check_out) }, id);
});

const DICH_VU_MAU = [
  ['Thu\u00ea xe', 'Thu\u00ea xe m\u00e1y', 'ng\u00e0y', 150000], ['Thu\u00ea xe', 'Xe \u0111i\u1ec7n 4\u20136 ch\u1ed7', 'gi\u1edd', 200000], ['Thu\u00ea xe', '\u0110\u01b0a \u0111\u00f3n ga/b\u1ebfn xe Thanh H\u00f3a', 'l\u01b0\u1ee3t', 300000],
  ['N\u01b0\u1edbc u\u1ed1ng', 'N\u01b0\u1edbc su\u1ed1i', 'chai', 10000], ['N\u01b0\u1edbc u\u1ed1ng', 'N\u01b0\u1edbc ng\u1ecdt', 'lon', 15000], ['N\u01b0\u1edbc u\u1ed1ng', 'Bia', 'lon', 20000],
  ['\u0102n u\u1ed1ng', '\u0102n s\u00e1ng', 'su\u1ea5t', 50000], ['\u0102n u\u1ed1ng', 'Ti\u1ec7c n\u01b0\u1edbng BBQ', 'su\u1ea5t', 250000],
  ['S\u1ef1 ki\u1ec7n', 'Trang tr\u00ed sinh nh\u1eadt', 'g\u00f3i', 500000], ['S\u1ef1 ki\u1ec7n', 'Thu\u00ea loa k\u00e9o', 'bu\u1ed5i', 300000], ['S\u1ef1 ki\u1ec7n', 'Ti\u1ec7c ngo\u00e0i tr\u1eddi / team building', 'g\u00f3i', 2000000],
  ['Gi\u1eb7t \u1ee7i', 'Gi\u1eb7t \u1ee7i', 'kg', 30000],
];
function servicesList() {
  if (!all('services').length && !getSetting('servicesSeeded')) {
    insertMany('services', DICH_VU_MAU.map((x, i) => ({ id: i + 1, group: x[0], name: x[1], unit: x[2], price: x[3], active: 1, sort: i })));
    setSetting('servicesSeeded', { at: nowStr() });
  }
  return all('services').slice().sort((a, c) => (a.sort || 0) - (c.sort || 0)).map(s => ({ id: s.id, group: s.group, name: s.name, unit: s.unit, price: s.price, active: Number(s.active) !== 0 ? 1 : 0 }));
}
route('GET', '/api/services', ANY, () => ({ services: servicesList() }));
route('PUT', '/api/services', ADMIN, req => {
  const items = (req.body || {}).items || [];
  if (items.length > 300) throw new HttpError(400, 'T\u1ed1i \u0111a 300 d\u1ecbch v\u1ee5');
  const s = v => String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
  const keep = {};
  let next = nextId('services');
  items.forEach((it, i) => {
    const row = { group: s(it.group).slice(0, 40) || 'Kh\u00e1c', name: s(it.name).slice(0, 80), unit: s(it.unit).slice(0, 20) || 'l\u1ea7n', price: Math.max(0, Math.round(+it.price || 0)), active: it.active ? 1 : 0, sort: i };
    if (!row.name) throw new HttpError(400, 'D\u1ecbch v\u1ee5 \u1edf d\u00f2ng ' + (i + 1) + ' ch\u01b0a c\u00f3 t\u00ean');
    const cur = it.id ? all('services').find(x => x.id === +it.id) : null;
    if (cur) { Object.assign(cur, row); update('services', cur); keep[cur.id] = 1; }
    else { const o = insert('services', Object.assign({ id: next++ }, row)); keep[o.id] = 1; }
  });
  const used = {}; all('usages').forEach(u => { used[u.service_id] = 1; });
  all('services').filter(x => !keep[x.id]).forEach(x => { if (used[x.id]) { if (Number(x.active) !== 0) { x.active = 0; update('services', x); } } });
  removeWhere('services', x => !keep[x.id] && !used[x.id]);
  log(req.user.username, 'danh-muc-dich-vu', items.length + ' m\u1ee5c');
  return { services: servicesList() };
});
route('POST', '/api/bookings/:id/services', STAFF, req => {
  const b = findBooking(intId(req.params)), body = req.body || {};
  if (b.status === 'cancelled') throw new HttpError(400, '\u0110\u1eb7t ph\u00f2ng \u0111\u00e3 h\u1ee7y, kh\u00f4ng th\u00eam d\u1ecbch v\u1ee5 \u0111\u01b0\u1ee3c');
  const sv = body.serviceId ? all('services').find(x => x.id === +body.serviceId) : null;
  const name = String(body.name || (sv && sv.name) || '').trim().slice(0, 80);
  if (!name) throw new HttpError(400, 'Ch\u1ecdn d\u1ecbch v\u1ee5');
  const qty = Math.round((+body.qty || 1) * 100) / 100;
  if (!(qty > 0) || qty > 9999) throw new HttpError(400, 'S\u1ed1 l\u01b0\u1ee3ng kh\u00f4ng h\u1ee3p l\u1ec7');
  const price = body.price !== undefined && body.price !== '' ? Math.max(0, Math.round(+body.price || 0)) : (sv ? sv.price : 0);
  const date = isDate(body.date) ? body.date : today();
  insert('usages', { id: nextId('usages'), booking_id: b.id, code: b.code, service_id: sv ? sv.id : 0, group: String(body.group || (sv && sv.group) || 'Kh\u00e1c').slice(0, 40), name, unit: String(body.unit || (sv && sv.unit) || '').slice(0, 20),
    qty, price, amount: Math.round(qty * price), use_date: date, note: String(body.note || '').slice(0, 200), created_by: req.user.username, created_at: nowStr() });
  b.updated_at = nowStr(); update('bookings', b);
  log(req.user.username, 'them-dich-vu', { code: b.code, name, qty, price });
  return { booking: getBooking(b.id) };
});
route('DELETE', '/api/bookings/:id/services/:uid', STAFF, req => {
  const b = findBooking(intId(req.params)), uid = parseInt(req.params.uid, 10);
  const u = all('usages').find(x => x.id === uid && x.booking_id === b.id);
  if (!u) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y d\u1ecbch v\u1ee5');
  removeWhere('usages', x => x.id === uid);
  log(req.user.username, 'xoa-dich-vu', { code: b.code, name: u.name, amount: u.amount });
  return { booking: getBooking(b.id) };
});

/* ---------- Ph\u00e2n t\u00edch ho\u1ea1t \u0111\u1ed9ng ---------- */
route('GET', '/api/analytics', STAFF, req => {
  const q = req.query, td = today();
  let to = isDate(q.to) ? q.to : td, from = isDate(q.from) ? q.from : addDays(to, -29);
  if (from > to) { const t = from; from = to; to = t; }
  if (nights(from, to) > 400) from = addDays(to, -400);
  const end = addDays(to, 1);
  const days = []; for (let d = from; d < end; d = addDays(d, 1)) days.push(d);
  const nDays = days.length;
  const props = structure().properties.filter(p => Number(p.active) !== 0 && (!q.property || p.id === q.property));
  const pids = props.map(p => p.id);
  const rooms = all('rooms').filter(r => Number(r.active) !== 0 && pids.indexOf(r.property_id) >= 0);
  const units = all('units').filter(u => pids.indexOf(u.property_id) >= 0 && rooms.some(r => r.unit_id === u.id));
  const STAY = ['confirmed', 'checkedin', 'checkedout'];
  const bks = all('bookings').filter(b => pids.indexOf(b.property_id) >= 0);
  const stays = bks.filter(b => STAY.indexOf(b.status) >= 0 && roomList(b).length && b.check_in < end && from < b.check_out);
  const dowCount = [0, 0, 0, 0, 0, 0, 0];
  days.forEach(d => { dowCount[dowOf(d)]++; });
  const P = {};
  props.forEach(p => {
    const rc = rooms.filter(r => r.property_id === p.id).length;
    P[p.id] = { id: p.id, name: p.name, color: p.color, kind: p.kind, rooms: rc, capacity: rc * nDays, roomNights: 0, roomRevenue: 0, serviceRevenue: 0, bookings: 0, guests: 0,
      dowOcc: [0, 0, 0, 0, 0, 0, 0], dowArr: [0, 0, 0, 0, 0, 0, 0], daily: days.map(() => 0), dailyRev: days.map(() => 0), whole: 0, single: 0 };
  });
  const byRoom = {}, byUnit = {}, bySource = {}, los = { '1': 0, '2': 0, '3': 0, '4-6': 0, '7+': 0 }, lead = { 'Trong ng\u00e0y': 0, '1\u20133 ng\u00e0y': 0, '4\u20137 ng\u00e0y': 0, '8\u201330 ng\u00e0y': 0, 'Tr\u00ean 30 ng\u00e0y': 0 };
  stays.forEach(b => {
    const p = P[b.property_id]; if (!p) return;
    const rl = roomList(b), n = Math.max(1, nights(b.check_in, b.check_out)), perNight = (b.total - (b.discount || 0)) / n;
    let inRange = 0;
    for (let d = b.check_in; d < b.check_out; d = addDays(d, 1)) {
      if (d < from || d >= end) continue;
      const i = days.indexOf(d), w = dowOf(d);
      inRange++;
      p.roomNights += rl.length; p.roomRevenue += perNight; p.dowOcc[w] += rl.length; p.daily[i] += rl.length; p.dailyRev[i] += perNight;
      rl.forEach(r => { byRoom[r] = (byRoom[r] || 0) + 1; });
    }
    if (!inRange) return;
    if (b.check_in >= from && b.check_in < end) {
      p.bookings++; p.guests += (+b.adults || 0) + (+b.children || 0); p.dowArr[dowOf(b.check_in)]++;
      bySource[b.source] = (bySource[b.source] || 0) + 1;
      los[n === 1 ? '1' : n === 2 ? '2' : n === 3 ? '3' : n <= 6 ? '4-6' : '7+']++;
      const ld = Math.max(0, nights(String(b.created_at || b.check_in).slice(0, 10), b.check_in));
      lead[ld === 0 ? 'Trong ng\u00e0y' : ld <= 3 ? '1\u20133 ng\u00e0y' : ld <= 7 ? '4\u20137 ng\u00e0y' : ld <= 30 ? '8\u201330 ng\u00e0y' : 'Tr\u00ean 30 ng\u00e0y']++;
      if (b.mode === 'whole') p.whole++; else p.single++;
    }
  });
  all('usages').forEach(u => {
    if (!(u.use_date >= from && u.use_date < end)) return;
    const b = bks.find(x => x.id === u.booking_id);
    if (b && P[b.property_id]) P[b.property_id].serviceRevenue += u.amount;
  });
  rooms.forEach(r => { const un = r.unit_id; byUnit[un] = byUnit[un] || { nights: 0, rooms: 0 }; byUnit[un].nights += byRoom[r.id] || 0; byUnit[un].rooms++; });
  const created = bks.filter(b => String(b.created_at).slice(0, 10) >= from && String(b.created_at).slice(0, 10) < end);
  const cancelled = created.filter(b => ENDED.indexOf(b.status) >= 0).length;
  const list = props.map(p => {
    const x = P[p.id];
    x.roomRevenue = Math.round(x.roomRevenue); x.dailyRev = x.dailyRev.map(Math.round);
    x.occupancy = x.capacity ? x.roomNights / x.capacity : 0;
    x.adr = x.roomNights ? Math.round(x.roomRevenue / x.roomNights) : 0;
    x.revpar = x.capacity ? Math.round(x.roomRevenue / x.capacity) : 0;
    x.dowPct = x.dowOcc.map((v, i) => (x.rooms && dowCount[i] ? v / (x.rooms * dowCount[i]) : 0));
    x.units = units.filter(u => u.property_id === p.id).sort((a, c) => (a.sort || 0) - (c.sort || 0)).map(u => ({ id: u.id, name: u.name, pct: byUnit[u.id] && byUnit[u.id].rooms ? byUnit[u.id].nights / (byUnit[u.id].rooms * nDays) : 0 }));
    return x;
  });
  const sum = k => list.reduce((s, x) => s + x[k], 0);
  const roomNights = sum('roomNights'), capacity = sum('capacity'), roomRevenue = sum('roomRevenue');
  const totalDow = [0, 1, 2, 3, 4, 5, 6].map(i => { const cap = list.reduce((s, x) => s + x.rooms * dowCount[i], 0); return cap ? list.reduce((s, x) => s + x.dowOcc[i], 0) / cap : 0; });
  const topRooms = rooms.map(r => ({ id: r.id, name: r.name, propertyId: r.property_id, unit: (getUnit(r.unit_id) || {}).name, nights: byRoom[r.id] || 0 })).sort((a, c) => c.nights - a.nights);
  const leadTimes = stays.filter(b => b.check_in >= from && b.check_in < end).map(b => Math.max(0, nights(String(b.created_at || b.check_in).slice(0, 10), b.check_in)));
  const stayLens = stays.filter(b => b.check_in >= from && b.check_in < end).map(b => nights(b.check_in, b.check_out));
  return {
    from, to, days, dowCount, properties: list,
    totals: { roomNights, capacity, occupancy: capacity ? roomNights / capacity : 0, roomRevenue, serviceRevenue: sum('serviceRevenue'), bookings: sum('bookings'), guests: sum('guests'),
      adr: roomNights ? Math.round(roomRevenue / roomNights) : 0, revpar: capacity ? Math.round(roomRevenue / capacity) : 0,
      avgStay: stayLens.length ? stayLens.reduce((s, x) => s + x, 0) / stayLens.length : 0, avgLead: leadTimes.length ? leadTimes.reduce((s, x) => s + x, 0) / leadTimes.length : 0,
      created: created.length, cancelled, cancelRate: created.length ? cancelled / created.length : 0 },
    dow: totalDow, bySource: Object.keys(bySource).map(k => ({ source: k, count: bySource[k] })).sort((a, c) => c.count - a.count),
    los: Object.keys(los).map(k => ({ label: k, count: los[k] })), lead: Object.keys(lead).map(k => ({ label: k, count: lead[k] })),
    topRooms: topRooms.slice(0, 10), idleRooms: topRooms.filter(r => !r.nights).length,
  };
});

/* ---------- Bi\u00ean lai ---------- */
const CHU_SO = ['kh\u00f4ng', 'm\u1ed9t', 'hai', 'ba', 'b\u1ed1n', 'n\u0103m', 's\u00e1u', 'b\u1ea3y', 't\u00e1m', 'ch\u00edn'];
function docBaSo(n, full) {
  const tr = Math.floor(n / 100), ch = Math.floor((n % 100) / 10), dv = n % 10, out = [];
  if (full || tr) out.push(CHU_SO[tr] + ' tr\u0103m');
  if (ch > 1) { out.push(CHU_SO[ch] + ' m\u01b0\u01a1i'); if (dv === 1) out.push('m\u1ed1t'); else if (dv === 5) out.push('l\u0103m'); else if (dv) out.push(CHU_SO[dv]); }
  else if (ch === 1) { out.push('m\u01b0\u1eddi'); if (dv === 5) out.push('l\u0103m'); else if (dv) out.push(CHU_SO[dv]); }
  else if (dv) { if (full || tr) out.push('l\u1ebb'); out.push(CHU_SO[dv]); }
  return out.join(' ');
}
function docSoTien(n) {
  n = Math.round(Math.abs(n || 0));
  if (!n) return 'Kh\u00f4ng \u0111\u1ed3ng';
  const units = ['', ' ngh\u00ecn', ' tri\u1ec7u', ' t\u1ef7', ' ngh\u00ecn t\u1ef7', ' tri\u1ec7u t\u1ef7'], parts = [];
  let i = 0;
  while (n > 0) { const g = n % 1000; n = Math.floor(n / 1000); parts.unshift({ g, u: units[i++] }); }
  const s = parts.map((x, k) => (x.g ? docBaSo(x.g, k > 0) + x.u : '')).filter(Boolean).join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1) + ' \u0111\u1ed3ng';
}
const RCPT_CSS = `
.rcpt{--ink:#14262a;--ink2:#4c6266;--ink3:#7d9194;--line:#d7e1e1;--acc:#0b6e75;font-family:"Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);background:#fff;font-size:12.5px;line-height:1.45;max-width:720px;margin:0 auto;padding:22px 26px}
.rcpt *{box-sizing:border-box}
.rcpt .rh{display:flex;gap:14px;align-items:flex-start;padding-bottom:12px;border-bottom:2px solid var(--acc)}
.rcpt .rh svg{flex:none;width:54px;height:54px}.rh img.lg{flex:none;width:auto;max-width:110px;height:auto;max-height:60px;object-fit:contain}
.rcpt .rh .bz{flex:1;min-width:0}
.rcpt .rh .bz b{font-size:17px;display:block;color:var(--acc);letter-spacing:.01em}
.rcpt .rh .bz div{color:var(--ink2);font-size:11.5px}
.rcpt .rh .no{text-align:right;font-size:11.5px;color:var(--ink2);white-space:nowrap}
.rcpt .rh .no b{display:block;font-family:"IBM Plex Mono",ui-monospace,Menlo,monospace;font-size:14px;color:var(--ink)}
.rcpt h1{font-size:18px;text-align:center;margin:16px 0 2px;letter-spacing:.04em}
.rcpt .st{text-align:center;color:var(--ink2);font-size:11.5px;margin-bottom:12px}
.rcpt .st span{display:inline-block;padding:1px 10px;border-radius:20px;border:1px solid var(--acc);color:var(--acc);font-weight:700}
.rcpt .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;margin:8px 0 12px}
.rcpt .box h3{font-size:10.5px;text-transform:uppercase;letter-spacing:.07em;color:var(--ink3);margin:0 0 4px;font-weight:700}
.rcpt dl{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;margin:0}
.rcpt dt{color:var(--ink3)}
.rcpt dd{margin:0;font-weight:600;overflow-wrap:anywhere}
.rcpt table{width:100%;border-collapse:collapse;margin:6px 0}
.rcpt th{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink3);text-align:left;padding:6px 6px;border-bottom:1px solid var(--line)}
.rcpt td{padding:6px 6px;border-bottom:1px solid var(--line);vertical-align:top}
.rcpt .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.rcpt tfoot td{border-bottom:0;padding:4px 6px}
.rcpt tfoot tr.tt td{font-size:14px;font-weight:800;border-top:2px solid var(--ink)}
.rcpt tfoot tr.bl td{font-size:14px;font-weight:800;color:#b03a2e}
.rcpt .words{font-style:italic;color:var(--ink2);margin:2px 0 10px}
.rcpt .pay{display:flex;gap:14px;align-items:center;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;margin:8px 0}
.rcpt .pay .q{width:118px;height:118px;flex:none}
.rcpt .pay .q svg{width:100%;height:100%}
.rcpt .note{font-size:11.5px;color:var(--ink2);border-left:3px solid var(--acc);padding:4px 10px;margin:10px 0;white-space:pre-line}
.rcpt .sign{display:grid;grid-template-columns:1fr 1fr;text-align:center;margin-top:14px;gap:20px}
.rcpt .sign b{display:block}
.rcpt .sign i{display:block;color:var(--ink3);font-size:11px}
.rcpt .sign .sp{height:58px}
.rcpt .ft{text-align:center;color:var(--ink3);font-size:11px;margin-top:12px;border-top:1px solid var(--line);padding-top:8px}
@media print{
  .rcpt{padding:0;font-size:10.5px;line-height:1.35;max-width:none}
  .rcpt .rh{padding-bottom:8px}.rcpt .rh svg{width:44px;height:44px}.rh img.lg{max-width:90px;max-height:46px}.rcpt .rh .bz b{font-size:14.5px}
  .rcpt h1{font-size:15px;margin:10px 0 2px}.rcpt .st{margin-bottom:6px}
  .rcpt .grid{gap:6px 16px;margin:4px 0 6px}.rcpt th,.rcpt td{padding:4px 5px}
  .rcpt tfoot tr.tt td,.rcpt tfoot tr.bl td{font-size:12.5px}
  .rcpt .pay{padding:6px 10px;margin:6px 0;break-inside:avoid}.rcpt .pay .q{width:92px;height:92px}
  .rcpt .note{margin:6px 0;font-size:10px}.rcpt .sign{margin-top:8px;break-inside:avoid}.rcpt .sign .sp{height:44px}
  .rcpt .ft{margin-top:6px;padding-top:4px}
}
.rcpt.p80{max-width:80mm;padding:6px 4px;font-size:11px}
.rcpt.p80 .rh{flex-direction:column;align-items:center;text-align:center;gap:4px}
.rcpt.p80 .rh .no{text-align:center}
.rcpt.p80 .grid{grid-template-columns:1fr;gap:6px}
.rcpt.p80 .pay{flex-direction:column;text-align:center}
.rcpt.p80 h1{font-size:15px}
.rcpt.p80 .sign .sp{height:36px}
`;
/* Logo c\u00f4ng ty: khai b\u00e1o \u1edf C\u00e0i \u0111\u1eb7t \u2192 Chung & bi\u00ean lai \u2192 Bi\u00ean lai; ch\u01b0a c\u00f3 th\u00ec d\u00f9ng bi\u1ec3u t\u01b0\u1ee3ng trang */
function companyLogo() {
  let u = '';
  try { u = (getSetting('receipt') || {}).logo || getSetting('business').iconUrl || PropertiesService.getScriptProperties().getProperty('ICON_URL') || ''; } catch (e) {}
  return nhImg(u);
}
/* Logo hi\u1ec7n trong \u1ee9ng d\u1ee5ng v\u00e0 m\u00e0n h\u00ecnh \u0111\u0103ng nh\u1eadp: C\u00e0i \u0111\u1eb7t \u2192 Giao di\u1ec7n; tr\u1ed1ng th\u00ec d\u00f9ng logo c\u00f4ng ty */
function appLogo() { let u = ''; try { u = (getSetting('theme') || {}).logo || ''; } catch (e) {} return u || companyLogo(); }
function rcptLogo() { const u = companyLogo(); return u ? '<img class="lg" src="' + hx(u + (u.indexOf('googleusercontent.com/d/') > 0 ? '=w300' : '')) + '" alt="">' : RCPT_LOGO; }
const RCPT_LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#0b6e75"/><path d="M64 26V49a15 15 0 0 1-15 15H20z" fill="#2a5db0" opacity=".55"/><circle cx="46" cy="15" r="4.5" fill="#ffc861"/><path d="M15 29 L32 15 L49 29" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20.5 27v12h23V27" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.5 39v-6h7v6" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><path d="M13 51c3.2 0 3.2-2.4 6.4-2.4s3.2 2.4 6.4 2.4 3.2-2.4 6.4-2.4 3.2 2.4 6.4 2.4 3.2-2.4 6.4-2.4 3.2 2.4 6.4 2.4" fill="none" stroke="#9fe8e1" stroke-width="3" stroke-linecap="round"/></svg>';
const RCPT_STATUS = { pending: 'Ch\u1edd x\u00e1c nh\u1eadn', hold: 'Gi\u1eef ph\u00f2ng', confirmed: '\u0110\u00e3 x\u00e1c nh\u1eadn', checkedin: '\u0110ang l\u01b0u tr\u00fa', checkedout: '\u0110\u00e3 tr\u1ea3 ph\u00f2ng', cancelled: '\u0110\u00e3 h\u1ee7y', noshow: 'Kh\u00f4ng \u0111\u1ebfn (No-show)' };
const RCPT_SOURCE = { direct: 'T\u1ea1i qu\u1ea7y', phone: '\u0110i\u1ec7n tho\u1ea1i', zalo: 'Zalo', facebook: 'Facebook', online: 'Web \u0111\u1eb7t ph\u00f2ng', booking: 'Booking.com', agoda: 'Agoda', traveloka: 'Traveloka', other: 'Kh\u00e1c' };
function hx(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function money(n) { return Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' \u20ab'; }
function receiptHtml(id, issuer) {
  const b = findBooking(id), bk = shapeBooking(b, true), st = allSettings(), bz = st.business, rc = getSetting('receipt'), bank = st.bank;
  const prop = getProperty(b.property_id) || {}, n = nights(b.check_in, b.check_out);
  const lines = [[`Ti\u1ec1n ${b.mode === 'whole' ? 'thu\u00ea nguy\u00ean c\u0103n' : 'ph\u00f2ng'} \u00b7 ${roomsLabel(b)}`, `${n} \u0111\u00eam`, n ? Math.round(b.total / n) : b.total, b.total]];
  (bk.services || []).forEach(s => lines.push([`${s.group} \u00b7 ${s.name}${s.note ? ' (' + s.note + ')' : ''}`, `${s.qty} ${s.unit}`, s.price, s.amount]));
  if (bk.discount) lines.push([`Gi\u1ea3m gi\u00e1${bk.discountNote ? ' \u00b7 ' + bk.discountNote : ''}`, '', -bk.discount, -bk.discount]);
  if (ENDED.indexOf(b.status) >= 0) { lines.length = 0; if (bk.cancelFee) lines.push([(b.status === 'noshow' ? 'Ph\u00ed kh\u00f4ng \u0111\u1ebfn (No-show)' : 'Ph\u00ed h\u1ee7y ph\u00f2ng') + ' \u00b7 ' + roomsLabel(b), '', bk.cancelFee, bk.cancelFee]); }
  const grand = bk.grandTotal, paid = bk.paid, bal = Math.max(0, grand - paid);
  const deposit = Math.round(b.total * (st.deposit.pct || 0) / 100 / 1000) * 1000;
  const bankName = (BANKS.find(x => x[0] === bank.bin) || ['', ''])[1];
  let qr = '';
  if (rc.showQr !== false && bal > 0 && bank.bin && bank.acc) { try { qr = qrToSVG(vietqrPayload(bank.bin, bank.acc, bal, b.code)); } catch (e) {} }
  const issued = nowStr(), p80 = rc.paper === '80mm';
  const addr = prop.address || bz.address || '';
  const contact = [bz.phone || rc.hotline ? '\u0110T: ' + hx(rc.hotline || bz.phone) : '', rc.email ? 'Email: ' + hx(rc.email) : '', rc.website ? hx(rc.website) : ''].filter(Boolean).join(' \u00b7 ');
  return `<style>${RCPT_CSS}</style><div class="rcpt ${p80 ? 'p80' : ''}">
  <div class="rh">${rcptLogo()}<div class="bz"><b>${hx(rc.companyName || bz.name)}</b>${rc.companyName && rc.companyName !== prop.name ? `<div><b style="font-size:12.5px;color:#14262a;display:inline">${hx(prop.name)}</b></div>` : `<div>${hx(prop.name)}</div>`}<div>${hx(addr)}</div>${contact ? `<div>${contact}</div>` : ''}${rc.taxCode ? `<div>MST: ${hx(rc.taxCode)}</div>` : ''}</div>
    <div class="no">S\u1ed1<b>${hx(b.code)}</b>${fmtDate(issued.slice(0, 10))} ${issued.slice(11, 16)}</div></div>
  <h1>${hx(rc.title || 'BI\u00caN LAI X\u00c1C NH\u1eacN \u0110\u1eb6T PH\u00d2NG')}</h1>
  <div class="st"><span>${RCPT_STATUS[b.status] || b.status}</span> \u00b7 Ngu\u1ed3n: ${RCPT_SOURCE[b.source] || b.source}${b.ota_ref ? ' \u00b7 M\u00e3 OTA ' + hx(b.ota_ref) : ''}</div>
  <div class="grid">
    <div class="box"><h3>Kh\u00e1ch h\u00e0ng</h3><dl><dt>H\u1ecd t\u00ean</dt><dd>${hx(b.guest_name)}</dd>${b.phone ? `<dt>\u0110i\u1ec7n tho\u1ea1i</dt><dd>${hx(b.phone)}</dd>` : ''}${b.id_no ? `<dt>CCCD/HC</dt><dd>${hx(b.id_no)}</dd>` : ''}<dt>S\u1ed1 kh\u00e1ch</dt><dd>${b.adults} ng\u01b0\u1eddi l\u1edbn${b.children ? ', ' + b.children + ' tr\u1ebb em' : ''}</dd></dl></div>
    <div class="box"><h3>L\u01b0u tr\u00fa</h3><dl><dt>C\u01a1 s\u1edf</dt><dd>${hx(prop.name)}</dd><dt>Ph\u00f2ng</dt><dd>${hx(roomsLabel(b))}</dd><dt>Nh\u1eadn ph\u00f2ng</dt><dd>${fmtDate(b.check_in)} \u00b7 t\u1eeb ${hx(bz.checkInTime)}</dd><dt>Tr\u1ea3 ph\u00f2ng</dt><dd>${fmtDate(b.check_out)} \u00b7 tr\u01b0\u1edbc ${hx(bz.checkOutTime)}</dd><dt>S\u1ed1 \u0111\u00eam</dt><dd>${n}</dd></dl></div>
  </div>
  <table><thead><tr><th>N\u1ed9i dung</th><th class="n">SL</th><th class="n">\u0110\u01a1n gi\u00e1</th><th class="n">Th\u00e0nh ti\u1ec1n</th></tr></thead><tbody>
  ${lines.map(l => `<tr><td>${hx(l[0])}</td><td class="n">${hx(l[1])}</td><td class="n">${money(l[2])}</td><td class="n">${money(l[3])}</td></tr>`).join('')}
  </tbody><tfoot>
  <tr class="tt"><td colspan="3">T\u1ed5ng c\u1ed9ng</td><td class="n">${money(grand)}</td></tr>
  ${(bk.payments || []).filter(p => p.status === 'ok').map(p => `<tr><td colspan="3">${p.amount < 0 ? 'Ho\u00e0n ti\u1ec1n' : '\u0110\u00e3 thu'} ${fmtDate(String(p.createdAt).slice(0, 10))} \u00b7 ${hx(p.method)}${p.payer ? ' \u00b7 ' + hx(p.payer) : ''}${p.note ? ' \u00b7 ' + hx(p.note) : ''}</td><td class="n">${p.amount < 0 ? '+ ' + money(-p.amount) : '\u2212 ' + money(p.amount)}</td></tr>`).join('')}
  <tr><td colspan="3"><b>\u0110\u00e3 thanh to\u00e1n / \u0111\u1eb7t c\u1ecdc</b></td><td class="n"><b>${money(paid)}</b></td></tr>
  <tr class="bl"><td colspan="3">${bk.overpaid ? 'Kh\u00e1ch \u0111\u00e3 tr\u1ea3 th\u1eeba (s\u1ebd ho\u00e0n/kh\u1ea5u tr\u1eeb)' : 'C\u00f2n ph\u1ea3i thanh to\u00e1n'}</td><td class="n">${money(bk.overpaid || bal)}</td></tr>
  </tfoot></table>
  ${paid ? `<div class="words">S\u1ed1 ti\u1ec1n \u0111\u00e3 thanh to\u00e1n b\u1eb1ng ch\u1eef: ${docSoTien(paid)}.</div>` : ''}
  ${!paid && deposit && ['pending', 'confirmed'].indexOf(b.status) >= 0 ? `<div class="note">Vui l\u00f2ng \u0111\u1eb7t c\u1ecdc ${st.deposit.pct}% (${money(deposit)}) \u0111\u1ec3 gi\u1eef ph\u00f2ng.</div>` : ''}
  ${qr ? `<div class="pay"><div class="q">${qr}</div><div><b>Qu\u00e9t m\u00e3 \u0111\u1ec3 thanh to\u00e1n ${money(bal)}</b><div>Ng\u00e2n h\u00e0ng: ${hx(bankName)}</div><div>S\u1ed1 TK: <b>${hx(bank.acc)}</b></div><div>Ch\u1ee7 TK: ${hx(bank.name)}</div><div>N\u1ed9i dung: <b>${hx(b.code)}</b></div></div></div>` : ''}
  ${bk.invoice && (bk.invoice.company || bk.invoice.tax) ? `<div class="box" style="margin-top:8px"><h3>Th\u00f4ng tin xu\u1ea5t h\u00f3a \u0111\u01a1n</h3><dl><dt>\u0110\u01a1n v\u1ecb</dt><dd>${hx(bk.invoice.company)}</dd>${bk.invoice.tax ? `<dt>MST</dt><dd>${hx(bk.invoice.tax)}</dd>` : ''}${bk.invoice.address ? `<dt>\u0110\u1ecba ch\u1ec9</dt><dd>${hx(bk.invoice.address)}</dd>` : ''}${bk.invoice.email ? `<dt>Email</dt><dd>${hx(bk.invoice.email)}</dd>` : ''}</dl></div>` : ''}
  ${rc.note ? `<div class="note">${hx(rc.note)}</div>` : ''}
  <div class="sign"><div><b>Kh\u00e1ch h\u00e0ng</b><i>(K\u00fd, ghi r\u00f5 h\u1ecd t\u00ean)</i><div class="sp"></div>${hx(b.guest_name)}</div><div><b>Ng\u01b0\u1eddi l\u1eadp bi\u00ean lai</b><i>(K\u00fd, ghi r\u00f5 h\u1ecd t\u00ean)</i><div class="sp"></div>${hx((issuer && (issuer.name || issuer.username)) || rc.signer || '')}</div></div>
  <div class="ft">${hx(rc.footer || 'C\u1ea3m \u01a1n Qu\u00fd kh\u00e1ch \u0111\u00e3 l\u1ef1a ch\u1ecdn ' + (bz.name || 'ch\u00fang t\u00f4i') + '!')}</div>
</div>`;
}
/* Link ch\u00ednh th\u1ee9c c\u1ee7a \u1ee9ng d\u1ee5ng. Apps Script c\u00f3 th\u1ec3 c\u00f3 nhi\u1ec1u b\u1ea3n tri\u1ec3n khai; ScriptApp.getService().getUrl() \u0111\u00f4i khi tr\u1ea3 v\u1ec1
   m\u1ed9t b\u1ea3n kh\u00e1c (\u0111ang ch\u1ea1y code c\u0169), l\u00e0m link bi\u00ean lai v\u00e0 m\u00e3 QR m\u1edf sai ch\u1ed7. Link n\u00e0y khai b\u00e1o \u1edf C\u00e0i \u0111\u1eb7t \u2192 Th\u00f4ng tin chung. */
const APP_URL_RE = /^https:\/\/script\.google\.com\/(a\/[\w.-]+\/)?macros\/(u\/\d+\/)?s\/[\w-]{20,}\/exec$/;
function appUrl() {
  let u = '';
  try { u = String((getSetting('business') || {}).appUrl || '').trim(); } catch (e) {}
  return APP_URL_RE.test(u) ? u.replace(/\/u\/\d+\//, '/') : ScriptApp.getService().getUrl();
}
function receiptLink(code, username) { return appUrl() + '?bienlai=' + encodeURIComponent(code) + (username ? '&nv=' + encodeURIComponent(username) : '') + '&t=' + publicToken('rc:' + code + (username ? ':' + username : '')); }
function receiptLinkOld(code) { return appUrl() + '?bienlai=' + encodeURIComponent(code) + '&t=' + publicToken('rc:' + code); }
route('GET', '/api/bookings/:id/receipt', STAFF, req => {
  const b = findBooking(intId(req.params));
  log(req.user.username, 'in-bien-lai', b.code);
  return { html: receiptHtml(b.id, req.user), link: receiptLink(b.code, req.user.username), paper: getSetting('receipt').paper || 'a5' };
});

/* =====================================================================
 * 8b. T\u00ccNH HU\u1ed0NG NGHI\u1ec6P V\u1ee4: h\u1ee7y/no-show theo ch\u00ednh s\u00e1ch, gia h\u1ea1n, \u0111\u1ed5i ph\u00f2ng gi\u1eefa k\u1ef3,
 *     t\u00e1ch ph\u00f2ng, gi\u1ea3m gi\u00e1, ph\u1ee5 thu, kh\u00f3a ph\u00f2ng, y\u00eau c\u1ea7u & s\u1ef1 c\u1ed1, c\u1ea3nh b\u00e1o, l\u1ecbch s\u1eed
 * ===================================================================== */
function needActive(b, list, msg) { if (list.indexOf(b.status) < 0) throw new HttpError(400, msg || 'Tr\u1ea1ng th\u00e1i \u0111\u1eb7t ph\u00f2ng kh\u00f4ng cho ph\u00e9p thao t\u00e1c n\u00e0y'); }
function newCode() { let code = genCode(); while (all('bookings').some(y => y.code === code)) code = genCode(); return code; }
function linkGroup(b) { if (!b.group_code) { b.group_code = b.code; update('bookings', b); } return b.group_code; }
function freeFor(propId, mode, checkIn, checkOut, excludeId) {
  const busy = busyRooms(checkIn, checkOut, excludeId || 0), s = structure(), pricing = getSetting('pricing');
  const price = base => { let t = 0; for (let d = checkIn; d < checkOut; d = addDays(d, 1)) t += Math.round(base * nightFactor(d, pricing) / 1000) * 1000; return t; };
  if (mode === 'whole') return s.units.filter(u => u.property_id === propId && s.rooms.filter(r => r.unit_id === u.id).every(r => !busy[r.id])).map(u => ({ id: u.id, name: u.name, total: price(u.price_whole || 0) }));
  return s.rooms.filter(r => r.property_id === propId && !busy[r.id]).map(r => ({ id: r.id, name: r.name, unit: (getUnit(r.unit_id) || {}).name || '', hk: r.hk_status || 'clean', total: price(r.price || 0) }));
}

/* ---- H\u1ee7y / kh\u00f4ng \u0111\u1ebfn theo ch\u00ednh s\u00e1ch ---- */
function cancelQuote(b, kind) {
  const pol = getSetting('policy'), t = today(), n = Math.max(1, nights(b.check_in, b.check_out));
  const paid = all('payments').filter(p => p.booking_id === b.id && payOk(p)).reduce((s, p) => s + p.amount, 0);
  let fee = 0, rule = '';
  if (kind === 'noshow') {
    const k = Math.min(n, +pol.noshowNights || 0);
    fee = Math.round(b.total / n * k / 1000) * 1000;
    rule = 'Kh\u00f4ng \u0111\u1ebfn: thu ' + k + ' \u0111\u00eam \u0111\u1ea7u theo ch\u00ednh s\u00e1ch';
  } else {
    const before = nights(t, b.check_in);
    if (before >= (+pol.freeCancelDays || 0)) { fee = 0; rule = 'H\u1ee7y tr\u01b0\u1edbc ' + before + ' ng\u00e0y (\u2265 ' + pol.freeCancelDays + ' ng\u00e0y): mi\u1ec5n ph\u00ed'; }
    else { fee = Math.round(b.total * (+pol.cancelFeePct || 0) / 100 / 1000) * 1000; rule = 'H\u1ee7y s\u00e1t ng\u00e0y (c\u00f2n ' + Math.max(0, before) + ' ng\u00e0y, d\u01b0\u1edbi ' + pol.freeCancelDays + ' ng\u00e0y): ph\u00ed ' + pol.cancelFeePct + '% ti\u1ec1n ph\u00f2ng'; }
  }
  if (b.source !== 'direct' && b.source !== 'phone' && b.source !== 'zalo' && b.source !== 'facebook' && b.source !== 'online') rule += '. \u0110\u01a1n OTA: \u0111\u1ed1i chi\u1ebfu th\u00eam \u0111i\u1ec1u ki\u1ec7n h\u1ee7y tr\u00ean ' + (SRC_LABEL[b.source] || 'OTA');
  fee = Math.min(fee, b.total);
  return { kind, fee, paid, refund: Math.max(0, paid - fee), due: Math.max(0, fee - paid), rule };
}
route('GET', '/api/bookings/:id/cancel', STAFF, req => {
  const b = findBooking(intId(req.params));
  return cancelQuote(b, req.query.kind === 'noshow' ? 'noshow' : 'cancel');
});
route('POST', '/api/bookings/:id/cancel', STAFF, req => {
  const b = findBooking(intId(req.params)), body = req.body || {}, kind = body.kind === 'noshow' ? 'noshow' : 'cancel';
  needActive(b, ['pending', 'hold', 'confirmed'], 'Ch\u1ec9 h\u1ee7y ho\u1eb7c ghi No-show cho \u0111\u1eb7t ph\u00f2ng ch\u01b0a nh\u1eadn ph\u00f2ng');
  if (kind === 'noshow' && b.check_in > today()) throw new HttpError(400, 'Ch\u01b0a \u0111\u1ebfn ng\u00e0y nh\u1eadn ph\u00f2ng n\u00ean ch\u01b0a ghi No-show \u0111\u01b0\u1ee3c');
  const q = cancelQuote(b, kind);
  const fee = body.fee !== undefined && body.fee !== '' ? Math.max(0, Math.round(+body.fee || 0)) : q.fee;
  const refund = body.refund !== undefined && body.refund !== '' ? Math.max(0, Math.round(+body.refund || 0)) : Math.max(0, q.paid - fee);
  if (refund > Math.max(0, q.paid)) throw new HttpError(400, 'S\u1ed1 ti\u1ec1n ho\u00e0n l\u1edbn h\u01a1n s\u1ed1 kh\u00e1ch \u0111\u00e3 tr\u1ea3');
  if (fee !== q.fee && !String(body.note || '').trim()) throw new HttpError(400, 'Ph\u00ed kh\u00e1c ch\u00ednh s\u00e1ch: nh\u1eadp l\u00fd do \u0111i\u1ec1u ch\u1ec9nh');
  const from = b.status;
  b.status = kind === 'noshow' ? 'noshow' : 'cancelled'; b.cancel_fee = fee; b.hold_until = '';
  b.cancel_note = (q.rule + (body.note ? ' \u00b7 ' + String(body.note).trim() : '')).slice(0, 300);
  b.updated_at = nowStr(); update('bookings', b);
  log(req.user.username, kind === 'noshow' ? 'no-show' : 'huy-dat-phong', { code: b.code, from, fee, refund, policyFee: q.fee, note: body.note || '' });
  if (refund > 0) addPayment(b.id, { kind: 'hoan', amount: refund, method: body.refundMethod || 'Chuy\u1ec3n kho\u1ea3n', note: 'Ho\u00e0n ti\u1ec1n ' + (kind === 'noshow' ? 'No-show' : 'h\u1ee7y ph\u00f2ng') + (body.refundTo ? ' \u00b7 TK nh\u1eadn: ' + String(body.refundTo).slice(0, 80) : ''), payer: body.refundTo || '' }, req.user);
  return { booking: getBooking(b.id) };
});

/* ---- Gi\u1ea3m gi\u00e1 c\u00f3 l\u00fd do v\u00e0 ng\u01b0\u1eddi duy\u1ec7t ---- */
route('POST', '/api/bookings/:id/discount', STAFF, req => {
  const b = findBooking(intId(req.params)), body = req.body || {};
  if (ENDED.indexOf(b.status) >= 0) throw new HttpError(400, '\u0110\u1eb7t ph\u00f2ng \u0111\u00e3 h\u1ee7y');
  const amt = Math.max(0, Math.round(+body.amount || 0)), note = String(body.note || '').trim().slice(0, 200);
  if (amt > b.total) throw new HttpError(400, 'Gi\u1ea3m gi\u00e1 kh\u00f4ng \u0111\u01b0\u1ee3c l\u1edbn h\u01a1n ti\u1ec1n ph\u00f2ng');
  if (amt && !note) throw new HttpError(400, 'Nh\u1eadp l\u00fd do gi\u1ea3m gi\u00e1');
  const lim = +getSetting('policy').maxDiscountPct || 0;
  if (req.user.role !== 'admin' && b.total && amt / b.total * 100 > lim + 1e-9) throw new HttpError(403, 'L\u1ec5 t\u00e2n ch\u1ec9 \u0111\u01b0\u1ee3c gi\u1ea3m t\u1ed1i \u0111a ' + lim + '% ti\u1ec1n ph\u00f2ng (' + money(Math.floor(b.total * lim / 100)) + '). M\u1ee9c cao h\u01a1n c\u1ea7n t\u00e0i kho\u1ea3n qu\u1ea3n l\u00fd duy\u1ec7t.');
  const old = b.discount || 0;
  b.discount = amt; b.discount_note = amt ? note : ''; b.discount_by = amt ? req.user.username : ''; b.updated_at = nowStr(); update('bookings', b);
  log(req.user.username, 'giam-gia', { code: b.code, from: old, to: amt, note });
  return { booking: getBooking(b.id) };
});

/* ---- Ph\u1ee5 thu nhanh: nh\u1eadn s\u1edbm, tr\u1ea3 mu\u1ed9n, th\u00eam ng\u01b0\u1eddi ---- */
route('POST', '/api/bookings/:id/surcharge', STAFF, req => {
  const b = findBooking(intId(req.params)), body = req.body || {}, pol = getSetting('policy');
  if (ENDED.indexOf(b.status) >= 0) throw new HttpError(400, '\u0110\u1eb7t ph\u00f2ng \u0111\u00e3 h\u1ee7y');
  const n = Math.max(1, nights(b.check_in, b.check_out)), avg = b.total / n, r1k = v => Math.round(v / 1000) * 1000;
  let name, qty = 1, price, unit = 'l\u1ea7n', date = today() < b.check_in ? b.check_in : today() >= b.check_out ? addDays(b.check_out, -1) : today();
  if (body.type === 'early') { name = 'Ph\u1ee5 thu nh\u1eadn ph\u00f2ng s\u1edbm'; price = r1k(avg * (+pol.earlyPct || 0) / 100); date = b.check_in; }
  else if (body.type === 'late') { name = 'Ph\u1ee5 thu tr\u1ea3 ph\u00f2ng mu\u1ed9n'; price = r1k(avg * (+pol.latePct || 0) / 100); date = addDays(b.check_out, -1); }
  else if (body.type === 'guest') { const k = Math.max(1, Math.min(50, parseInt(body.qty, 10) || 1)); name = 'Ph\u1ee5 thu th\u00eam ' + k + ' ng\u01b0\u1eddi \u00d7 ' + n + ' \u0111\u00eam'; qty = k * n; unit = 'ng\u01b0\u1eddi/\u0111\u00eam'; price = +pol.extraGuestFee || 0; }
  else throw new HttpError(400, 'Lo\u1ea1i ph\u1ee5 thu kh\u00f4ng h\u1ee3p l\u1ec7');
  if (body.price !== undefined && body.price !== '') price = Math.max(0, Math.round(+body.price || 0));
  insert('usages', { id: nextId('usages'), booking_id: b.id, code: b.code, service_id: 0, group: 'Ph\u1ee5 thu', name, unit, qty, price, amount: Math.round(qty * price), use_date: date, note: String(body.note || '').slice(0, 200), created_by: req.user.username, created_at: nowStr() });
  b.updated_at = nowStr(); update('bookings', b);
  log(req.user.username, 'phu-thu', { code: b.code, name, amount: qty * price });
  return { booking: getBooking(b.id) };
});

/* ---- Gia h\u1ea1n: kh\u00f4ng t\u1ef1 gia h\u1ea1n khi ph\u00f2ng \u0111\u00e3 c\u00f3 \u0111\u1eb7t k\u1ebf ti\u1ebfp (t\u00ecnh hu\u1ed1ng B) ---- */
route('POST', '/api/bookings/:id/extend', STAFF, req => {
  const id = intId(req.params), b = findBooking(id), body = req.body || {};
  needActive(b, ['hold', 'confirmed', 'checkedin'], 'Ch\u1ec9 gia h\u1ea1n \u0111\u1eb7t ph\u00f2ng \u0111\u00e3 x\u00e1c nh\u1eadn ho\u1eb7c \u0111ang \u1edf');
  if (!roomList(b).length) throw new HttpError(400, 'Ch\u01b0a x\u1ebfp ph\u00f2ng');
  const out = body.checkOut;
  if (!isDate(out) || out <= b.check_out) throw new HttpError(400, 'Ng\u00e0y tr\u1ea3 ph\u00f2ng m\u1edbi ph\u1ea3i sau ' + fmtDate(b.check_out));
  if (nights(b.check_in, out) > 90) throw new HttpError(400, 'T\u1ed1i \u0111a 90 \u0111\u00eam');
  const alt = (body.roomIds && body.roomIds.length) || (body.unitIds && body.unitIds.length);
  if (!alt) {
    const q = quote({ propertyId: b.property_id, mode: b.mode, roomIds: roomList(b), checkIn: b.check_out, checkOut: out, excludeId: id });
    if (q.conflicts.length) {
      const alternatives = freeFor(b.property_id, b.mode, b.check_out, out, id);
      if (body.dryRun) return { ok: false, conflicts: q.conflicts, message: conflictMsg(q.conflicts), alternatives, from: b.check_out, to: out };
      throw new HttpError(409, 'Kh\u00f4ng gia h\u1ea1n \u0111\u01b0\u1ee3c tr\u00ean ph\u00f2ng hi\u1ec7n t\u1ea1i: ' + conflictMsg(q.conflicts) + '. Ch\u1ecdn ph\u00f2ng thay th\u1ebf cho c\u00e1c \u0111\u00eam gia h\u1ea1n.', { alternatives });
    }
    if (body.dryRun) return { ok: true, add: q.total, nights: nights(b.check_out, out), from: b.check_out, to: out };
    const from = b.check_out;
    b.check_out = out; b.total += q.total; b.commission = calcCommission(b.source, b.total); b.updated_at = nowStr(); update('bookings', b);
    log(req.user.username, 'gia-han', { code: b.code, from, to: out, add: q.total });
    return { booking: getBooking(id) };
  }
  /* Gia h\u1ea1n sang ph\u00f2ng kh\u00e1c: t\u1ea1o \u0111\u1eb7t ph\u00f2ng n\u1ed1i ti\u1ebfp c\u00f9ng nh\u00f3m */
  const g = linkGroup(b);
  const gs = all('guests').filter(x => x.booking_id === b.id).map(x => ({ name: x.name, dob: x.dob, gender: x.gender, idType: x.id_type, idNo: x.id_no, nationality: x.nationality, address: x.address, phone: x.phone }));
  const nb = createBooking({ propertyId: b.property_id, mode: b.mode, roomIds: body.roomIds, unitIds: body.unitIds, checkIn: b.check_out, checkOut: out, guestName: b.guest_name, phone: b.phone, email: b.email, idNo: b.id_no, nationality: b.nationality,
    adults: b.adults, children: b.children, source: b.source, status: 'confirmed', note: 'Gia h\u1ea1n t\u1eeb ' + b.code + ' (chuy\u1ec3n ph\u00f2ng)', guests: gs, collect: b.collect }, req.user, { groupCode: g });
  log(req.user.username, 'gia-han-doi-phong', { code: b.code, newCode: nb.code, from: b.check_out, to: out });
  return { booking: nb, from: getBooking(id) };
});

/* ---- \u0110\u1ed5i ph\u00f2ng gi\u1eefa k\u1ef3 l\u01b0u tr\u00fa, c\u00f3 ch\u00eanh l\u1ec7ch gi\u00e1 v\u00e0 l\u1ecbch s\u1eed ---- */
route('POST', '/api/bookings/:id/move', STAFF, req => {
  const id = intId(req.params), b = findBooking(id), body = req.body || {};
  needActive(b, ['hold', 'confirmed', 'checkedin'], 'Kh\u00f4ng \u0111\u1ed5i ph\u00f2ng \u0111\u01b0\u1ee3c cho \u0111\u1eb7t ph\u00f2ng n\u00e0y');
  const from = isDate(body.from) ? body.from : today();
  if (!(from > b.check_in && from < b.check_out)) throw new HttpError(400, 'Ng\u00e0y \u0111\u1ed5i ph\u00f2ng ph\u1ea3i n\u1eb1m trong th\u1eddi gian l\u01b0u tr\u00fa (sau ng\u00e0y nh\u1eadn, tr\u01b0\u1edbc ng\u00e0y tr\u1ea3). \u0110\u1ed5i c\u1ea3 k\u1ef3 th\u00ec d\u00f9ng \u201c\u0110\u1ed5i ph\u00f2ng/c\u0103n\u201d.');
  const q = quote({ propertyId: b.property_id, mode: b.mode, roomIds: body.roomIds, unitIds: body.unitIds, checkIn: from, checkOut: b.check_out, excludeId: id });
  if (q.conflicts.length) throw new HttpError(409, conflictMsg(q.conflicts));
  const old = quote({ propertyId: b.property_id, mode: b.mode, roomIds: roomList(b), checkIn: from, checkOut: b.check_out, excludeId: id });
  const diff = q.total - old.total;
  if (body.dryRun) return { diff, oldTotal: old.total, newTotal: q.total, nights: nights(from, b.check_out) };
  const charge = body.charge !== undefined && body.charge !== '' ? Math.round(+body.charge || 0) : diff;
  const fromRooms = roomList(b), toRooms = q.rooms.map(r => r.id);
  const oldLabel = roomsLabel(b);
  b.rooms = toRooms.join(','); b.updated_at = nowStr(); update('bookings', b);
  const newLabel = roomsLabel(b);
  if (charge) insert('usages', { id: nextId('usages'), booking_id: b.id, code: b.code, service_id: 0, group: 'Ph\u1ee5 thu', name: 'Ch\u00eanh l\u1ec7ch \u0111\u1ed5i ph\u00f2ng ' + oldLabel + ' \u2192 ' + newLabel, unit: 'l\u1ea7n', qty: 1, price: charge, amount: charge, use_date: from, note: String(body.reason || '').slice(0, 200), created_by: req.user.username, created_at: nowStr() });
  if (b.status === 'checkedin') all('rooms').filter(r => fromRooms.indexOf(r.id) >= 0 && toRooms.indexOf(r.id) < 0).forEach(r => { r.hk_status = 'dirty'; r.flag = ''; update('rooms', r); });
  insert('moves', { booking_id: b.id, code: b.code, from_rooms: oldLabel, to_rooms: newLabel, from_date: from, charge, reason: String(body.reason || '').slice(0, 200), created_by: req.user.username, created_at: nowStr() });
  log(req.user.username, 'doi-phong-giua-ky', { code: b.code, from: oldLabel, to: newLabel, date: from, charge });
  return { booking: getBooking(id) };
});

/* ---- T\u00e1ch ph\u00f2ng ra \u0111\u1eb7t ph\u00f2ng ri\u00eang (\u0111o\u00e0n nh\u1eadn ph\u00f2ng t\u1eebng nh\u00f3m, thanh to\u00e1n ri\u00eang) ---- */
route('POST', '/api/bookings/:id/split', STAFF, req => {
  const id = intId(req.params), b = findBooking(id), body = req.body || {};
  needActive(b, ['pending', 'hold', 'confirmed', 'checkedin'], 'Kh\u00f4ng t\u00e1ch \u0111\u01b0\u1ee3c \u0111\u1eb7t ph\u00f2ng n\u00e0y');
  const cur = roomList(b);
  let pick = [];
  if (b.mode === 'whole') (body.unitIds || []).forEach(u => { all('rooms').filter(r => r.unit_id === u && cur.indexOf(r.id) >= 0).forEach(r => pick.push(r.id)); });
  else pick = (body.roomIds || []).filter(r => cur.indexOf(r) >= 0);
  if (!pick.length) throw new HttpError(400, 'Ch\u1ecdn ph\u00f2ng/c\u0103n c\u1ea7n t\u00e1ch');
  if (pick.length >= cur.length) throw new HttpError(400, 'Ph\u1ea3i gi\u1eef l\u1ea1i \u00edt nh\u1ea5t m\u1ed9t ph\u00f2ng/c\u0103n \u1edf \u0111\u1eb7t ph\u00f2ng g\u1ed1c');
  const baseOf = list => {
    if (b.mode === 'whole') { const us = {}; list.forEach(r => { const rm = getRoom(r); if (rm) us[rm.unit_id] = 1; }); return Object.keys(us).reduce((s, u) => s + ((getUnit(u) || {}).price_whole || 0), 0); }
    return list.reduce((s, r) => s + ((getRoom(r) || {}).price || 0), 0);
  };
  const all0 = baseOf(cur), part = baseOf(pick);
  const share = all0 ? part / all0 : pick.length / cur.length;
  const newTotal = Math.round(b.total * share / 1000) * 1000;
  const g = linkGroup(b);
  const code = newCode(), now = nowStr();
  const nb = { id: nextId('bookings'), code, property_id: b.property_id, mode: b.mode, rooms: pick.join(','), check_in: b.check_in, check_out: b.check_out, guest_name: String(body.guestName || b.guest_name).slice(0, 120), phone: String(body.phone || b.phone).slice(0, 30), email: b.email,
    id_no: body.guestName ? '' : b.id_no, nationality: b.nationality, adults: Math.max(1, parseInt(body.adults, 10) || 1), children: 0, source: b.source, status: b.status, total: newTotal, paid: 0, note: ('T\u00e1ch t\u1eeb ' + b.code + '. ' + (body.note || '')).slice(0, 480), ota_ref: b.ota_ref,
    ota_uid: '', ical_feed_id: 0, created_by: req.user.username, created_at: now, updated_at: now, req_qty: 0, group_code: g, hold_until: b.hold_until, discount: 0, commission: Math.round((b.commission || 0) * share / 1000) * 1000, collect: b.collect || 'hotel' };
  insert('bookings', nb);
  insert('guests', { booking_id: nb.id, name: nb.guest_name, dob: '', gender: '', id_type: 'CCCD', id_no: nb.id_no, nationality: nb.nationality, address: '', phone: nb.phone });
  b.rooms = cur.filter(r => pick.indexOf(r) < 0).join(','); b.total -= newTotal; b.commission = Math.max(0, (b.commission || 0) - nb.commission);
  if (b.discount > b.total) b.discount = b.total;
  b.updated_at = now; update('bookings', b);
  log(req.user.username, 'tach-phong', { code: b.code, newCode: code, rooms: pick.join(','), total: newTotal });
  return { booking: getBooking(nb.id), from: getBooking(id) };
});

/* ---- B\u1ea3ng k\u00ea \u0111o\u00e0n ---- */
function groupStatement(code) {
  const bs = all('bookings').filter(x => x.group_code === code || x.code === code).sort((a, c) => a.id - c.id);
  if (!bs.length) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y \u0111o\u00e0n');
  const rows = bs.map(x => shapeBooking(x, false));
  const st = allSettings(), bz = st.business, rc = getSetting('receipt'), bank = st.bank;
  const sum = k => rows.reduce((s, x) => s + (x[k] || 0), 0);
  const grand = sum('grandTotal'), paid = sum('paid'), bal = Math.max(0, grand - paid);
  let qr = '';
  if (rc.showQr !== false && bal > 0 && bank.bin && bank.acc) { try { qr = qrToSVG(vietqrPayload(bank.bin, bank.acc, bal, code)); } catch (e) {} }
  const bankName = (BANKS.find(x => x[0] === bank.bin) || ['', ''])[1], issued = nowStr();
  return `<style>${RCPT_CSS}</style><div class="rcpt"><div class="rh">${rcptLogo()}<div class="bz"><b>${hx(rc.companyName || bz.name)}</b><div>${hx(bz.address || '')}</div>${rc.taxCode ? `<div>MST: ${hx(rc.taxCode)}</div>` : ''}</div><div class="no">\u0110o\u00e0n<b>${hx(code)}</b>${fmtDate(issued.slice(0, 10))} ${issued.slice(11, 16)}</div></div>
  <h1>B\u1ea2NG K\u00ca THANH TO\u00c1N \u0110O\u00c0N</h1><div class="st">Tr\u01b0\u1edfng \u0111o\u00e0n / ng\u01b0\u1eddi \u0111\u1eb7t: <span>${hx(bs[0].guest_name)}</span>${bs[0].phone ? ' \u00b7 ' + hx(bs[0].phone) : ''} \u00b7 ${rows.length} \u0111\u1eb7t ph\u00f2ng</div>
  <table><thead><tr><th>M\u00e3 \u00b7 C\u01a1 s\u1edf \u00b7 Ph\u00f2ng</th><th class="n">Ng\u00e0y</th><th class="n">Ti\u1ec1n ph\u00f2ng + DV</th><th class="n">\u0110\u00e3 tr\u1ea3</th><th class="n">C\u00f2n l\u1ea1i</th></tr></thead><tbody>
  ${rows.map(x => `<tr><td><b>${hx(x.code)}</b> \u00b7 ${hx((getProperty(x.propertyId) || {}).name || '')}<br>${hx(roomsLabel(findBooking(x.id)))} \u00b7 ${hx(x.guestName)}${ENDED.indexOf(x.status) >= 0 ? ' \u00b7 ' + RCPT_STATUS[x.status] : ''}</td><td class="n">${fmtDate(x.checkIn).slice(0, 5)}\u2013${fmtDate(x.checkOut).slice(0, 5)}</td><td class="n">${money(x.grandTotal)}</td><td class="n">${money(x.paid)}</td><td class="n">${money(x.balance)}</td></tr>`).join('')}
  </tbody><tfoot><tr class="tt"><td colspan="2">T\u1ed5ng c\u1ed9ng \u0111o\u00e0n</td><td class="n">${money(grand)}</td><td class="n">${money(paid)}</td><td class="n">${money(bal)}</td></tr></tfoot></table>
  ${paid ? `<div class="words">\u0110o\u00e0n \u0111\u00e3 thanh to\u00e1n: ${docSoTien(paid)}.</div>` : ''}
  ${qr ? `<div class="pay"><div class="q">${qr}</div><div><b>Qu\u00e9t m\u00e3 \u0111\u1ec3 thanh to\u00e1n ${money(bal)}</b><div>Ng\u00e2n h\u00e0ng: ${hx(bankName)}</div><div>S\u1ed1 TK: <b>${hx(bank.acc)}</b></div><div>Ch\u1ee7 TK: ${hx(bank.name)}</div><div>N\u1ed9i dung: <b>${hx(code)}</b></div></div></div>` : ''}
  <div class="sign"><div><b>\u0110\u1ea1i di\u1ec7n \u0111o\u00e0n</b><i>(K\u00fd, ghi r\u00f5 h\u1ecd t\u00ean)</i><div class="sp"></div>${hx(bs[0].guest_name)}</div><div><b>Ng\u01b0\u1eddi l\u1eadp</b><i>(K\u00fd, ghi r\u00f5 h\u1ecd t\u00ean)</i><div class="sp"></div></div></div></div>`;
}
route('GET', '/api/groups/:code/statement', STAFF, req => ({ html: groupStatement(String(req.params.code)), paper: getSetting('receipt').paper === '80mm' ? '80mm' : 'a4' }));

/* ---- Kh\u00f3a ph\u00f2ng theo kho\u1ea3ng ng\u00e0y (s\u1eeda ch\u1eefa, b\u1ea3o tr\u00ec) ---- */
route('POST', '/api/blocks', STAFF, req => {
  const b = req.body || {};
  if (!isDate(b.from) || !isDate(b.to) || b.to <= b.from) throw new HttpError(400, 'Kho\u1ea3ng ng\u00e0y kh\u00f3a kh\u00f4ng h\u1ee3p l\u1ec7 (ng\u00e0y k\u1ebft th\u00fac l\u00e0 ng\u00e0y m\u1edf l\u1ea1i)');
  let ids = (b.roomIds || []).filter(r => getRoom(r));
  if (b.unitId) ids = all('rooms').filter(r => r.unit_id === b.unitId && Number(r.active) !== 0).map(r => r.id);
  if (!ids.length) throw new HttpError(400, 'Ch\u1ecdn ph\u00f2ng c\u1ea7n kh\u00f3a');
  const reason = String(b.reason || '').trim().slice(0, 160);
  if (!reason) throw new HttpError(400, 'Nh\u1eadp l\u00fd do kh\u00f3a ph\u00f2ng');
  const clash = all('bookings').filter(x => isBlocking(x) && x.check_in < b.to && b.from < x.check_out && roomList(x).some(r => ids.indexOf(r) >= 0));
  if (clash.length) throw new HttpError(409, 'Kh\u00f4ng kh\u00f3a \u0111\u01b0\u1ee3c: \u0111\u00e3 c\u00f3 \u0111\u1eb7t ph\u00f2ng ' + clash.map(x => x.code + ' (' + fmtDate(x.check_in) + ')').join(', ') + ' trong kho\u1ea3ng ng\u00e0y n\u00e0y. H\u00e3y chuy\u1ec3n kh\u00e1ch sang ph\u00f2ng kh\u00e1c tr\u01b0\u1edbc.');
  let id = nextId('blocks');
  const list = ids.map(r => ({ id: id++, room_id: r, from: b.from, to: b.to, reason, created_by: req.user.username, created_at: nowStr() }));
  insertMany('blocks', list);
  if (b.from <= today()) ids.forEach(r => { const rm = getRoom(r); if (rm) { rm.hk_status = 'maint'; update('rooms', rm); } });
  log(req.user.username, 'khoa-phong', { rooms: ids.join(','), from: b.from, to: b.to, reason });
  return { ok: true, count: list.length };
});
route('DELETE', '/api/blocks/:id', STAFF, req => {
  const id = intId(req.params), k = all('blocks').find(x => x.id === id);
  if (!k) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y l\u1ecbch kh\u00f3a');
  removeWhere('blocks', x => x.id === id);
  const rm = getRoom(k.room_id);
  if (rm && rm.hk_status === 'maint' && !blocksOn(today(), addDays(today(), 1)).some(x => x.room_id === rm.id)) { rm.hk_status = 'dirty'; update('rooms', rm); }
  log(req.user.username, 'mo-khoa-phong', { room: k.room_id, from: k.from, to: k.to });
  return { ok: true };
});

/* ---- C\u1edd \u201cKh\u00f4ng l\u00e0m phi\u1ec1n\u201d ---- */
route('POST', '/api/rooms/:rid/flag', ANY, req => {
  const r = getRoom(req.params.rid);
  if (!r) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y ph\u00f2ng');
  r.flag = (req.body || {}).dnd ? 'dnd' : ''; update('rooms', r);
  log(req.user.username, 'khong-lam-phien', { room: r.id, on: !!r.flag });
  return { ok: true };
});
/* ---- S\u1ee9c ch\u1ee9a t\u1eebng ph\u00f2ng ---- */
route('PUT', '/api/caps', ADMIN, req => {
  const m = (req.body || {}).rooms || {};
  all('rooms').forEach(r => { if (m[r.id] !== undefined) { const v = Math.max(0, Math.min(50, parseInt(m[r.id], 10) || 0)); if (v !== (+r.cap || 0)) { r.cap = v; update('rooms', r); } } });
  log(req.user.username, 'suc-chua', '');
  return structure();
});

/* ---- Y\u00eau c\u1ea7u & s\u1ef1 c\u1ed1 ---- */
const TICKET_KINDS = { 'ky-thuat': 'K\u1ef9 thu\u1eadt / h\u1ecfng h\u00f3c', 'buong-phong': 'D\u1ecdn ph\u00f2ng / thay ga, kh\u0103n', 'phuc-vu': 'Y\u00eau c\u1ea7u ph\u1ee5c v\u1ee5', minibar: 'Minibar / \u0111\u1ed3 d\u00f9ng', 'khieu-nai': 'Khi\u1ebfu n\u1ea1i (ti\u1ebfng \u1ed3n, ph\u00f2ng b\u1ea9n\u2026)', 'hu-hong': 'Kh\u00e1ch l\u00e0m h\u1ecfng t\u00e0i s\u1ea3n',
  'mat-the': 'M\u1ea5t ch\u00eca kh\u00f3a / th\u1ebb ph\u00f2ng', 'that-lac': '\u0110\u1ed3 th\u1ea5t l\u1ea1c / kh\u00e1ch qu\u00ean \u0111\u1ed3', 'mat-tai-san': 'Kh\u00e1ch m\u1ea5t t\u00e0i s\u1ea3n', 'an-ninh': 'An ninh, g\u00e2y m\u1ea5t tr\u1eadt t\u1ef1', 'y-te': 'S\u1ef1 c\u1ed1 y t\u1ebf', 'ha-tang': 'M\u1ea5t \u0111i\u1ec7n / n\u01b0\u1edbc / Internet', khac: 'Kh\u00e1c' };
const TICKET_STATUS = { moi: 'M\u1edbi', 'dang-xu-ly': '\u0110ang x\u1eed l\u00fd', xong: '\u0110\u00e3 xong', huy: 'H\u1ee7y' };
function shapeTicket(k) { return { id: k.id, kind: k.kind, kindLabel: TICKET_KINDS[k.kind] || k.kind, propertyId: k.property_id, roomId: k.room_id, roomName: (getRoom(k.room_id) || { name: k.room_id }).name || '', bookingId: k.booking_id, code: k.code, title: k.title, detail: k.detail, priority: k.priority, status: k.status, fee: k.fee, result: k.result, createdBy: k.created_by, createdAt: k.created_at, doneBy: k.done_by, doneAt: k.done_at }; }
function bookingForRoom(roomId) {
  const t = today(), list = all('bookings').filter(b => roomList(b).indexOf(roomId) >= 0);
  return list.find(b => b.status === 'checkedin') || list.filter(b => b.status === 'checkedout' && b.check_out >= addDays(t, -2)).sort((a, c) => (a.check_out < c.check_out ? 1 : -1))[0] || null;
}
route('GET', '/api/tickets', ANY, req => {
  const st = req.query.status || 'open';
  const rows = all('tickets').filter(k => st === 'all' ? true : st === 'open' ? (k.status === 'moi' || k.status === 'dang-xu-ly') : k.status === st).slice().sort((a, c) => c.id - a.id).slice(0, 500);
  return { tickets: rows.map(shapeTicket), kinds: TICKET_KINDS, statuses: TICKET_STATUS };
});
route('POST', '/api/tickets', ANY, req => {
  const b = req.body || {};
  if (!TICKET_KINDS[b.kind]) throw new HttpError(400, 'Ch\u1ecdn lo\u1ea1i y\u00eau c\u1ea7u/s\u1ef1 c\u1ed1');
  const title = String(b.title || '').trim().slice(0, 160);
  if (!title) throw new HttpError(400, 'Nh\u1eadp n\u1ed9i dung');
  const room = b.roomId ? getRoom(b.roomId) : null;
  let bk = b.bookingId ? all('bookings').find(x => x.id === +b.bookingId) : null;
  if (!bk && room) bk = bookingForRoom(room.id);
  const fee = Math.max(0, Math.round(+b.fee || 0));
  if (fee && !bk) throw new HttpError(400, 'C\u00f3 ph\u00ed/b\u1ed3i th\u01b0\u1eddng th\u00ec c\u1ea7n g\u1eafn v\u1edbi \u0111\u1eb7t ph\u00f2ng c\u1ee7a kh\u00e1ch');
  if (fee && req.user.role === 'housekeeping' && ['minibar', 'hu-hong', 'mat-the'].indexOf(b.kind) < 0) throw new HttpError(403, 'Bu\u1ed3ng ph\u00f2ng ch\u1ec9 ghi ph\u00ed minibar, h\u01b0 h\u1ecfng, m\u1ea5t th\u1ebb');
  const k = { id: nextId('tickets'), kind: b.kind, property_id: room ? room.property_id : (bk ? bk.property_id : String(b.propertyId || '')), room_id: room ? room.id : '', booking_id: bk ? bk.id : 0, code: bk ? bk.code : '', title, detail: String(b.detail || '').slice(0, 1000),
    priority: b.priority === 'cao' ? 'cao' : 'thuong', status: 'moi', fee, usage_id: 0, result: '', created_by: req.user.username, created_at: nowStr(), done_by: '', done_at: '' };
  if (fee) {
    const u = insert('usages', { id: nextId('usages'), booking_id: bk.id, code: bk.code, service_id: 0, group: b.kind === 'minibar' ? 'Minibar' : 'Ph\u1ee5 thu', name: (TICKET_KINDS[b.kind] + ': ' + title).slice(0, 80), unit: 'l\u1ea7n', qty: 1, price: fee, amount: fee, use_date: today() < bk.check_out ? today() : addDays(bk.check_out, -1), note: 'Phi\u1ebfu s\u1ef1 c\u1ed1 #' + k.id, created_by: req.user.username, created_at: nowStr() });
    k.usage_id = u.id;
  }
  if (b.blockRoom && room) { room.hk_status = 'maint'; update('rooms', room); }
  if (b.kind === 'buong-phong' && room && room.hk_status === 'clean') { room.hk_status = 'dirty'; update('rooms', room); }
  insert('tickets', k);
  log(req.user.username, 'bao-su-co', { id: k.id, kind: k.kind, room: k.room_id, code: k.code, fee });
  return { ticket: shapeTicket(k) };
});
route('PUT', '/api/tickets/:id', ANY, req => {
  const id = intId(req.params), k = all('tickets').find(x => x.id === id), b = req.body || {};
  if (!k) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y phi\u1ebfu');
  if (b.status && !TICKET_STATUS[b.status]) throw new HttpError(400, 'Tr\u1ea1ng th\u00e1i kh\u00f4ng h\u1ee3p l\u1ec7');
  const from = k.status;
  if (b.status) k.status = b.status;
  if (b.result !== undefined) k.result = String(b.result).slice(0, 1000);
  if (k.status === 'xong' || k.status === 'huy') { k.done_by = req.user.username; k.done_at = nowStr(); }
  update('tickets', k);
  if (k.status === 'xong' && b.releaseRoom && k.room_id) { const r = getRoom(k.room_id); if (r && r.hk_status === 'maint') { r.hk_status = 'dirty'; update('rooms', r); } }
  log(req.user.username, 'xu-ly-su-co', { id, from, to: k.status });
  return { ticket: shapeTicket(k) };
});

/* ---- C\u1ea3nh b\u00e1o c\u1ea7n x\u1eed l\u00fd ---- */
function alerts() {
  const t = today(), now = nowStr(), out = [];
  const bks = all('bookings');
  const label = b => b.guest_name + ' \u00b7 ' + b.code;
  /* Tr\u00f9ng ph\u00f2ng (overbooking) t\u1eeb \u0111\u00eam nay tr\u1edf \u0111i */
  const nightMap = {};
  bks.filter(b => isBlocking(b) && b.check_out > t).forEach(b => {
    roomList(b).forEach(r => {
      for (let d = b.check_in < t ? t : b.check_in; d < b.check_out; d = addDays(d, 1)) {
        const k = r + '|' + d;
        if (nightMap[k] && nightMap[k] !== b.id) { const o = bks.find(x => x.id === nightMap[k]); out.push({ level: 'bad', kind: 'overbooking', text: 'Tr\u00f9ng ph\u00f2ng ' + ((getRoom(r) || {}).name || r) + ' \u0111\u00eam ' + fmtDate(d) + ': ' + (o ? o.code : '') + ' v\u00e0 ' + b.code + '. Chuy\u1ec3n m\u1ed9t \u0111\u01a1n sang ph\u00f2ng kh\u00e1c ho\u1eb7c li\u00ean h\u1ec7 kh\u00e1ch \u0111\u1ec3 b\u1ed3i ho\u00e0n.', bookingId: b.id }); nightMap[k + '!'] = 1; break; }
        nightMap[k] = b.id;
      }
    });
  });
  bks.filter(b => b.status === 'hold').forEach(b => {
    if (holdExpired(b)) out.push({ level: 'warn', kind: 'hold', text: 'Gi\u1eef ph\u00f2ng \u0111\u00e3 qu\u00e1 h\u1ea1n (' + b.hold_until.slice(0, 16) + '), ph\u00f2ng \u0111\u00e3 \u0111\u01b0\u1ee3c nh\u1ea3: ' + label(b), bookingId: b.id });
    else if (b.hold_until && b.hold_until < Utilities.formatDate(new Date(Date.now() + 3 * 3600e3), TZ, 'yyyy-MM-dd HH:mm:ss')) out.push({ level: 'warn', kind: 'hold', text: 'S\u1eafp h\u1ebft h\u1ea1n gi\u1eef ph\u00f2ng ' + b.hold_until.slice(11, 16) + ' \u00b7 ' + label(b) + ': nh\u1eafc kh\u00e1ch \u0111\u1eb7t c\u1ecdc', bookingId: b.id });
  });
  bks.filter(b => ['pending', 'hold', 'confirmed'].indexOf(b.status) >= 0 && roomList(b).length && b.check_in < t && !holdExpired(b)).forEach(b => out.push({ level: 'warn', kind: 'noshow', text: 'Qu\u00e1 ng\u00e0y nh\u1eadn ph\u00f2ng ' + fmtDate(b.check_in) + ' nh\u01b0ng ch\u01b0a check-in: ' + label(b) + '. Li\u00ean h\u1ec7 kh\u00e1ch, gi\u1eef ho\u1eb7c ghi No-show.', bookingId: b.id }));
  bks.filter(b => b.status === 'checkedin' && b.check_out < t).forEach(b => out.push({ level: 'bad', kind: 'overdue', text: 'Qu\u00e1 h\u1ea1n tr\u1ea3 ph\u00f2ng t\u1eeb ' + fmtDate(b.check_out) + ': ' + label(b) + '. Gia h\u1ea1n ho\u1eb7c l\u00e0m th\u1ee7 t\u1ee5c tr\u1ea3 ph\u00f2ng.', bookingId: b.id }));
  all('payments').filter(p => p.status === 'cho-xac-minh').forEach(p => out.push({ level: 'warn', kind: 'verify', text: 'Ch\u1edd x\u00e1c minh chuy\u1ec3n kho\u1ea3n ' + money(p.amount) + ' \u00b7 ' + p.code + ' (' + String(p.created_at).slice(0, 16) + '). Ki\u1ec3m tra t\u00e0i kho\u1ea3n r\u1ed3i x\u00e1c nh\u1eadn.', bookingId: p.booking_id }));
  all('payments').filter(p => p.status === 'cho-duyet').forEach(p => out.push({ level: 'warn', kind: 'refund', text: 'Phi\u1ebfu ho\u00e0n ' + money(-p.amount) + ' \u00b7 ' + p.code + ' ch\u1edd qu\u1ea3n l\u00fd duy\u1ec7t' + (p.note ? ': ' + p.note : ''), bookingId: p.booking_id }));
  bks.filter(b => b.check_out >= addDays(t, -60) && b.paid > 0).forEach(b => { const s = shapeBooking(b, false); if (s.overpaid > 0 && !s.refundPending) out.push({ level: 'warn', kind: 'overpaid', text: 'Kh\u00e1ch tr\u1ea3 th\u1eeba ' + money(s.overpaid) + ': ' + label(b) + '. Ho\u00e0n ti\u1ec1n ho\u1eb7c kh\u1ea5u tr\u1eeb d\u1ecbch v\u1ee5.', bookingId: b.id }); });
  bks.filter(b => ['hold', 'confirmed'].indexOf(b.status) >= 0 && b.check_in >= t && b.check_in <= addDays(t, 2) && b.collect !== 'ota').forEach(b => { const s = shapeBooking(b, false); if (s.depositShort > 0) out.push({ level: 'info', kind: 'deposit', text: 'Ch\u01b0a \u0111\u1ee7 c\u1ecdc (thi\u1ebfu ' + money(s.depositShort) + '), \u0111\u1ebfn ' + fmtDate(b.check_in) + ': ' + label(b), bookingId: b.id }); });
  bks.filter(b => ['pending', 'hold', 'confirmed'].indexOf(b.status) >= 0 && (b.check_in === t || b.check_in === addDays(t, 1))).forEach(b => {
    const bad = roomList(b).map(getRoom).filter(r => r && (r.hk_status || 'clean') !== 'clean');
    if (bad.length) out.push({ level: b.check_in === t ? 'bad' : 'info', kind: 'hk', text: (b.check_in === t ? 'Kh\u00e1ch \u0111\u1ebfn h\u00f4m nay' : 'Kh\u00e1ch \u0111\u1ebfn ng\u00e0y mai') + ' nh\u01b0ng ph\u00f2ng ch\u01b0a s\u1eb5n s\u00e0ng: ' + bad.map(r => r.name + ' (' + (HK_LABEL[r.hk_status] || r.hk_status) + ')').join(', ') + ' \u00b7 ' + label(b), bookingId: b.id });
  });
  const feeds = all('feeds').filter(f => Number(f.active) !== 0);
  feeds.forEach(f => {
    if (/^L\u1ed7i/.test(f.last_status || '')) out.push({ level: 'bad', kind: 'ota', text: '\u0110\u1ed3ng b\u1ed9 ' + (SRC_LABEL[f.source] || 'OTA') + ' (' + f.target + ') l\u1ed7i: ' + String(f.last_status).slice(0, 140) + '. Ki\u1ec3m tra link, kh\u00f3a ph\u00f2ng th\u1ee7 c\u00f4ng tr\u00ean OTA n\u1ebfu c\u1ea7n.' });
    else if (/Tr\u00f9ng l\u1ecbch/.test(f.last_status || '')) out.push({ level: 'bad', kind: 'ota', text: (SRC_LABEL[f.source] || 'OTA') + ' c\u00f3 \u0111\u01a1n tr\u00f9ng l\u1ecbch ch\u01b0a nh\u1eadp \u0111\u01b0\u1ee3c: ' + String(f.last_status).split('Tr\u00f9ng l\u1ecbch:').pop().slice(0, 160) + '. X\u1eed l\u00fd t\u1ed3n ph\u00f2ng th\u1ee7 c\u00f4ng.' });
    else if (f.last_sync && f.last_sync < Utilities.formatDate(new Date(Date.now() - 6 * 3600e3), TZ, 'yyyy-MM-dd HH:mm:ss')) out.push({ level: 'warn', kind: 'ota', text: 'L\u1ecbch ' + (SRC_LABEL[f.source] || 'OTA') + ' (' + f.target + ') ch\u01b0a \u0111\u1ed3ng b\u1ed9 t\u1eeb ' + f.last_sync.slice(0, 16) + '.' });
  });
  all('tickets').filter(k => (k.status === 'moi' || k.status === 'dang-xu-ly') && k.priority === 'cao').forEach(k => out.push({ level: 'bad', kind: 'ticket', text: (TICKET_KINDS[k.kind] || k.kind) + (k.room_id ? ' \u00b7 ph\u00f2ng ' + ((getRoom(k.room_id) || {}).name || k.room_id) : '') + ': ' + k.title, ticketId: k.id }));
  const order = { bad: 0, warn: 1, info: 2 };
  return out.sort((a, c) => order[a.level] - order[c.level]).slice(0, 80);
}
route('GET', '/api/alerts', STAFF, () => ({ alerts: alerts() }));

/* ---- L\u1ecbch s\u1eed thao t\u00e1c c\u1ee7a m\u1ed9t \u0111\u1eb7t ph\u00f2ng (\u0111\u1ed1i chi\u1ebfu khi c\u00f3 tranh ch\u1ea5p) ---- */
route('GET', '/api/bookings/:id/history', STAFF, req => {
  const b = findBooking(intId(req.params)), key = '"' + b.code + '"';
  const rows = all('logs').filter(l => String(l.detail).indexOf(key) >= 0 || String(l.detail) === b.code).slice(-200).reverse();
  return { logs: rows.map(l => ({ at: l.at, username: l.username, action: l.action, detail: l.detail })) };
});

/* ---- Tra ph\u00f2ng tr\u1ed1ng nhanh ---- */
route('GET', '/api/free', STAFF, req => {
  const q = req.query;
  if (!isDate(q.checkIn) || !isDate(q.checkOut) || q.checkOut <= q.checkIn) throw new HttpError(400, 'Ng\u00e0y kh\u00f4ng h\u1ee3p l\u1ec7');
  const s = structure();
  return { properties: s.properties.filter(p => Number(p.active) !== 0).map(p => ({ id: p.id, name: p.name, kind: p.kind,
    units: p.kind !== 'room' ? freeFor(p.id, 'whole', q.checkIn, q.checkOut) : [], rooms: p.kind !== 'whole' ? freeFor(p.id, 'room', q.checkIn, q.checkOut) : [] })) };
});

/* =====================================================================
 * 9c. WEBSITE GI\u1edaI THI\u1ec6U: d\u1eef li\u1ec7u c\u00f4ng khai l\u1ea5y tr\u1ef1c ti\u1ebfp t\u1eeb c\u01a1 s\u1edf, ph\u00f2ng, gi\u00e1, d\u1ecbch v\u1ee5, ch\u00ednh s\u00e1ch
 * ===================================================================== */
const WEB_DEFAULT = { enabled: true, siteUrl: '', title: '', tagline: 'Ngh\u1ec9 d\u01b0\u1ee1ng b\u00ean bi\u1ec3n S\u1ea7m S\u01a1n', intro: '', heroImages: [], color: '', hotline: '', zalo: '', facebook: '', email: '', mapQuery: '',
  seo: '', gallery: [], reviews: [], faq: [], showServices: true, showMap: true, showGallery: true, notice: '' };
const WEB_PROP_DEFAULT = { show: true, short: '', long: '', images: [], amenities: [], roomTypes: [] };
const AMENITIES = { wifi: 'Wi-Fi mi\u1ec5n ph\u00ed', ac: '\u0110i\u1ec1u h\u00f2a', beach: 'G\u1ea7n bi\u1ec3n', pool: 'B\u1ec3 b\u01a1i', parking: 'Ch\u1ed7 \u0111\u1ed7 \u00f4 t\u00f4', kitchen: 'B\u1ebfp n\u1ea5u \u0103n', bbq: 'Khu BBQ', tv: 'TV m\u00e0n h\u00ecnh ph\u1eb3ng', hotwater: 'N\u01b0\u1edbc n\u00f3ng', family: 'Ph\u00f9 h\u1ee3p gia \u0111\u00ecnh',
  elevator: 'Thang m\u00e1y', breakfast: 'B\u1eefa s\u00e1ng', laundry: 'Gi\u1eb7t l\u00e0', karaoke: 'Karaoke', garden: 'S\u00e2n v\u01b0\u1eddn', pet: 'Cho mang th\u00fa c\u01b0ng', bike: 'Cho thu\u00ea xe m\u00e1y, xe \u0111\u1ea1p', pickup: '\u0110\u01b0a \u0111\u00f3n s\u00e2n bay, ga' };
function webSettings() { return Object.assign({}, WEB_DEFAULT, getSetting('website') || {}); }
function webProp(pid) { return Object.assign({}, WEB_PROP_DEFAULT, getSetting('web_' + pid) || {}); }
const cleanList = (a, n) => (Array.isArray(a) ? a : []).slice(0, n || 60);
const cleanImg = x => { const u = String((x && x.url) || x || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? { url: u.slice(0, 500), caption: String((x && x.caption) || '').slice(0, 120) } : null; };

function siteData() {
  const st = allSettings(), w = webSettings(), s = structure(), pol = getSetting('policy'), feat = getSetting('features') || {};
  const props = s.properties.filter(p => Number(p.active) !== 0).map(p => {
    const wc = webProp(p.id);
    if (wc.show === false) return null;
    const units = s.units.filter(u => u.property_id === p.id), rooms = s.rooms.filter(r => r.property_id === p.id);
    const capOfUnit = u => rooms.filter(r => r.unit_id === u.id).reduce((t, r) => t + roomCap(r), 0);
    const minPos = a => { const v = a.filter(x => x > 0); return v.length ? Math.min.apply(null, v) : 0; };
    const priceWhole = minPos(units.map(u => u.price_whole || 0)), priceRoom = minPos(rooms.map(r => r.price || 0));
    let types = cleanList(wc.roomTypes, 20).filter(t => t && t.name).map(t => ({ name: String(t.name).slice(0, 80), desc: String(t.desc || '').slice(0, 400), cap: +t.cap || 0, price: +t.price || 0, image: (cleanImg(t.image) || {}).url || '', size: String(t.size || '').slice(0, 30), bed: String(t.bed || '').slice(0, 60) }));
    if (!types.length) {
      if (p.kind === 'room') {
        const g = {};
        rooms.forEach(r => { const k = (r.price || 0) + '|' + roomCap(r); (g[k] = g[k] || { price: r.price || 0, cap: roomCap(r), count: 0 }).count++; });
        types = Object.keys(g).map(k => g[k]).sort((a, c) => a.price - c.price).map((x, i, arr) => ({ name: arr.length === 1 ? 'Ph\u00f2ng ' + x.cap + ' ng\u01b0\u1eddi' : (x.cap >= 4 ? 'Ph\u00f2ng gia \u0111\u00ecnh ' : i === 0 ? 'Ph\u00f2ng ti\u00eau chu\u1ea9n ' : 'Ph\u00f2ng cao c\u1ea5p ') + x.cap + ' ng\u01b0\u1eddi', desc: x.count + ' ph\u00f2ng', cap: x.cap, price: x.price, image: '' }));
      } else types = units.map(u => ({ name: u.name, desc: rooms.filter(r => r.unit_id === u.id).length + ' ph\u00f2ng ng\u1ee7' + (p.kind === 'mixed' ? ' \u00b7 thu\u00ea nguy\u00ean c\u0103n ho\u1eb7c t\u1eebng ph\u00f2ng' : ' \u00b7 thu\u00ea nguy\u00ean c\u0103n'), cap: capOfUnit(u), price: u.price_whole || 0, roomPrice: p.kind === 'mixed' ? minPos(rooms.filter(r => r.unit_id === u.id).map(r => r.price || 0)) : 0, image: '' }));
    }
    return { id: p.id, name: p.name, kind: p.kind, color: p.color, address: p.address || st.business.address, description: p.description || '', bookable: Number(p.online) !== 0,
      short: wc.short || p.description || '', long: wc.long || '', images: cleanList(wc.images, 30).map(cleanImg).filter(Boolean), amenities: cleanList(wc.amenities, 30).filter(k => AMENITIES[k]),
      units: units.length, rooms: rooms.length, cap: rooms.reduce((t, r) => t + roomCap(r), 0), priceWhole, priceRoom, roomTypes: types };
  }).filter(Boolean);
  const groups = {};
  servicesList().filter(x => x.active).forEach(x => { (groups[x.group] = groups[x.group] || []).push({ name: x.name, unit: x.unit, price: x.price }); });
  return {
    today: today(), bookingOn: feat.publicBooking !== false,
    business: { name: st.business.name, phone: st.business.phone, address: st.business.address, checkIn: st.business.checkInTime || '14:00', checkOut: st.business.checkOutTime || '12:00', email: (getSetting('receipt') || {}).email || '' },
    site: { title: w.title || st.business.name, tagline: w.tagline, intro: w.intro, heroImages: cleanList(w.heroImages, 8).map(cleanImg).filter(Boolean), color: /^#[0-9a-f]{6}$/i.test(w.color || '') ? w.color : '',
      hotline: w.hotline || st.business.phone, zalo: String(w.zalo || w.hotline || st.business.phone || '').replace(/[^0-9]/g, ''), facebook: w.facebook, email: w.email || (getSetting('receipt') || {}).email || '', mapQuery: w.mapQuery || st.business.address,
      gallery: w.showGallery === false ? [] : cleanList(w.gallery, 60).map(cleanImg).filter(Boolean), reviews: cleanList(w.reviews, 30).filter(r => r && r.text), faq: cleanList(w.faq, 30).filter(f => f && f.q && f.a),
      showServices: w.showServices !== false, showMap: w.showMap !== false, notice: w.notice || '' },
    amenities: AMENITIES, properties: props, services: Object.keys(groups).map(g => ({ group: g, items: groups[g] })),
    policy: { depositPct: st.deposit.pct, freeCancelDays: pol.freeCancelDays, cancelFeePct: pol.cancelFeePct, extraGuestFee: pol.extraGuestFee, weekendPct: st.pricing.weekendPct, weekendDays: st.pricing.weekendDays, holdHours: pol.holdHours }
  };
}
route('GET', '/api/public/site', PUBLIC, () => {
  if (webSettings().enabled === false) throw new HttpError(404, 'Website \u0111ang t\u1ea1m t\u1eaft');
  const c = CacheService.getScriptCache(), hit = c.get('site_v2');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  const d = siteData();
  try { const j = JSON.stringify(d); if (j.length < 90000) c.put('site_v2', j, 600); } catch (e) {}
  return d;
});
/* T\u00ecm ph\u00f2ng tr\u1ed1ng tr\u00ean website: m\u1ed7i c\u01a1 s\u1edf b\u00e1o c\u00f2n ch\u1ed7 cho s\u1ed1 kh\u00e1ch \u0111\u00e3 ch\u1ecdn hay kh\u00f4ng, gi\u00e1 d\u1ef1 ki\u1ebfn */
route('POST', '/api/public/search', PUBLIC, req => {
  const b = req.body || {}, people = Math.max(1, Math.min(60, (parseInt(b.adults, 10) || 1) + Math.ceil((parseInt(b.children, 10) || 0) / 2)));
  if (!isDate(b.checkIn) || !isDate(b.checkOut) || b.checkOut <= b.checkIn || b.checkIn < today()) throw new HttpError(400, 'Ng\u00e0y nh\u1eadn/tr\u1ea3 ph\u00f2ng kh\u00f4ng h\u1ee3p l\u1ec7');
  if (nights(b.checkIn, b.checkOut) > 30) throw new HttpError(400, 'T\u00ecm t\u1ed1i \u0111a 30 \u0111\u00eam');
  const out = [];
  all('properties').filter(p => Number(p.active) !== 0 && Number(p.online) !== 0 && webProp(p.id).show !== false).forEach(p => {
    const rooms = all('rooms').filter(r => r.property_id === p.id && Number(r.active) !== 0);
    if (!rooms.length) return;
    const n = capacityNights(p, b.checkIn, b.checkOut, 0), left = capacityLeft(p, n);
    const avgCap = Math.max(1, Math.round(rooms.reduce((t, r) => t + roomCap(r), 0) / rooms.length));
    const unitIds = {}; rooms.forEach(r => { unitIds[r.unit_id] = (unitIds[r.unit_id] || 0) + roomCap(r); });
    const unitCap = Math.max(1, Math.round(Object.keys(unitIds).reduce((t, k) => t + unitIds[k], 0) / Object.keys(unitIds).length));
    const opts = [];
    if (p.kind !== 'room') { const q = Math.ceil(people / unitCap); opts.push({ mode: 'whole', qty: q, ok: capacityFits(p, n, q, 0), left: left.units, total: estimatePrice(p, 'whole', q, b.checkIn, b.checkOut) }); }
    if (p.kind !== 'whole') { const q = Math.ceil(people / avgCap); opts.push({ mode: 'room', qty: q, ok: capacityFits(p, n, 0, q), left: left.rooms, total: estimatePrice(p, 'room', q, b.checkIn, b.checkOut) }); }
    out.push({ propertyId: p.id, name: p.name, kind: p.kind, options: opts, ok: opts.some(o => o.ok) });
  });
  return { checkIn: b.checkIn, checkOut: b.checkOut, nights: nights(b.checkIn, b.checkOut), people, results: out };
});

/* ---- Qu\u1ea3n tr\u1ecb n\u1ed9i dung website (ch\u1ec9 qu\u1ea3n l\u00fd) ---- */
route('GET', '/api/web', ADMIN, () => {
  const props = {};
  all('properties').forEach(p => { props[p.id] = webProp(p.id); });
  return { website: webSettings(), props, amenities: AMENITIES };
});
route('PUT', '/api/web', ADMIN, req => {
  const b = req.body || {}, str = (v, n) => String(v == null ? '' : v).slice(0, n || 2000);
  if (b.website) {
    const x = b.website, cur = webSettings();
    ['title', 'tagline', 'hotline', 'zalo', 'facebook', 'email', 'mapQuery', 'notice'].forEach(k => { if (x[k] !== undefined) cur[k] = str(x[k], k === 'notice' ? 300 : 200); });
    if (x.siteUrl !== undefined) { const u = str(x.siteUrl, 300).trim(); if (u && !/^https:\/\/[^\s"'<>]+$/i.test(u)) throw new HttpError(400, '\u0110\u1ecba ch\u1ec9 website ph\u1ea3i b\u1eaft \u0111\u1ea7u b\u1eb1ng https://'); cur.siteUrl = u; }
    if (x.intro !== undefined) cur.intro = str(x.intro, 3000);
    if (x.seo !== undefined) cur.seo = str(x.seo, 300);
    if (x.color !== undefined) cur.color = /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '';
    ['enabled', 'showServices', 'showMap', 'showGallery'].forEach(k => { if (x[k] !== undefined) cur[k] = !!x[k]; });
    if (x.heroImages) cur.heroImages = cleanList(x.heroImages, 8).map(cleanImg).filter(Boolean);
    if (x.gallery) cur.gallery = cleanList(x.gallery, 60).map(cleanImg).filter(Boolean);
    if (x.reviews) cur.reviews = cleanList(x.reviews, 30).map(r => ({ name: str(r.name, 80), from: str(r.from, 80), text: str(r.text, 600), stars: Math.max(1, Math.min(5, parseInt(r.stars, 10) || 5)) })).filter(r => r.text);
    if (x.faq) cur.faq = cleanList(x.faq, 30).map(f => ({ q: str(f.q, 200), a: str(f.a, 1000) })).filter(f => f.q && f.a);
    setSetting('website', cur);
  }
  if (b.props) Object.keys(b.props).forEach(pid => {
    if (!getProperty(pid)) return;
    const x = b.props[pid], cur = webProp(pid);
    if (x.show !== undefined) cur.show = !!x.show;
    if (x.short !== undefined) cur.short = str(x.short, 300);
    if (x.long !== undefined) cur.long = str(x.long, 4000);
    if (x.images) cur.images = cleanList(x.images, 30).map(cleanImg).filter(Boolean);
    if (x.amenities) cur.amenities = cleanList(x.amenities, 30).filter(k => AMENITIES[k]);
    if (x.roomTypes) cur.roomTypes = cleanList(x.roomTypes, 20).map(t => ({ name: str(t.name, 80), desc: str(t.desc, 400), cap: Math.max(0, Math.min(50, parseInt(t.cap, 10) || 0)), price: Math.max(0, Math.round(+t.price || 0)), size: str(t.size, 30), bed: str(t.bed, 60), image: (cleanImg(t.image) || {}).url || '' })).filter(t => t.name);
    setSetting('web_' + pid, cur);
  });
  try { CacheService.getScriptCache().remove('site_v2'); } catch (e) {}
  log(req.user.username, 'sua-website', '');
  return { website: webSettings() };
});
/* T\u1ea3i \u1ea3nh l\u00ean Google Drive (th\u01b0 m\u1ee5c \u201cH\u01b0\u1eddng \u0110\u1ed7 \u2013 \u1ea2nh website\u201d), chia s\u1ebb xem c\u00f4ng khai, tr\u1ea3 v\u1ec1 link \u1ea3nh */
route('POST', '/api/web/upload', ADMIN, req => {
  const b = req.body || {}, mime = String(b.mime || 'image/jpeg');
  if (!/^image\/(jpeg|png|webp|gif)$/.test(mime)) throw new HttpError(400, 'Ch\u1ec9 nh\u1eadn \u1ea3nh JPG, PNG, WEBP');
  const data = String(b.data || '').replace(/^data:[^,]*,/, '');
  if (!data || data.length > 8e6) throw new HttpError(400, '\u1ea2nh qu\u00e1 l\u1edbn (t\u1ed1i \u0111a kho\u1ea3ng 6 MB)');
  const blob = Utilities.newBlob(Utilities.base64Decode(data), mime, String(b.name || 'anh').replace(/[^\w.\- ]+/g, '_').slice(0, 80) || 'anh.jpg');
  const it = DriveApp.getFoldersByName('H\u01b0\u1eddng \u0110\u1ed7 \u2013 \u1ea2nh website');
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder('H\u01b0\u1eddng \u0110\u1ed7 \u2013 \u1ea2nh website');
  const f = folder.createFile(blob);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (e) { throw new HttpError(400, 'T\u00e0i kho\u1ea3n Google kh\u00f4ng cho chia s\u1ebb c\u00f4ng khai file tr\u00ean Drive, n\u00ean \u1ea3nh kh\u00f4ng hi\u1ec7n \u0111\u01b0\u1ee3c tr\u00ean website. H\u00e3y d\u00e1n link \u1ea3nh t\u1eeb n\u01a1i kh\u00e1c (Facebook, Imgur\u2026).'); }
  return { url: 'https://lh3.googleusercontent.com/d/' + f.getId(), id: f.getId() };
});
/* =====================================================================
 * NH\u00c0 H\u00c0NG: b\u00e0n, th\u1ef1c \u0111\u01a1n, g\u1ecdi m\u00f3n, b\u1ebfp, thanh to\u00e1n, ghi v\u00e0o ph\u00f2ng, g\u1ecdi m\u00f3n qua QR
 * ===================================================================== */
const RES = ['admin', 'staff', 'restaurant'], KIT = ['admin', 'staff', 'restaurant', 'kitchen'];
const NH_KIND = { ban: 'T\u1ea1i b\u00e0n', 'mang-ve': 'Mang v\u1ec1', phong: 'T\u1ea1i ph\u00f2ng' };
const NH_METHOD = { 'tien-mat': 'Ti\u1ec1n m\u1eb7t', 'chuyen-khoan': 'Chuy\u1ec3n kho\u1ea3n', the: 'Th\u1ebb', 'ghi-phong': 'Ghi v\u00e0o ph\u00f2ng' };
const NH_MENU_MAU = [
  ['M\u00f3n ch\u00ednh', 'C\u01a1m rang h\u1ea3i s\u1ea3n', '\u0111\u0129a', 85000], ['M\u00f3n ch\u00ednh', 'M\u00ec x\u00e0o b\u00f2', '\u0111\u0129a', 75000], ['M\u00f3n ch\u00ednh', 'L\u1ea9u h\u1ea3i s\u1ea3n', 'n\u1ed3i', 450000],
  ['H\u1ea3i s\u1ea3n', 'M\u1ef1c h\u1ea5p g\u1eebng', '\u0111\u0129a', 180000], ['H\u1ea3i s\u1ea3n', 'T\u00f4m n\u01b0\u1edbng mu\u1ed1i \u1edbt', '\u0111\u0129a', 220000], ['H\u1ea3i s\u1ea3n', 'Ngao h\u1ea5p s\u1ea3', '\u0111\u0129a', 90000],
  ['\u0102n s\u00e1ng', 'Ph\u1edf b\u00f2', 'b\u00e1t', 50000], ['\u0102n s\u00e1ng', 'B\u00e1nh m\u00ec \u1ed1p la', 'su\u1ea5t', 35000],
  ['\u0110\u1ed3 u\u1ed1ng', 'C\u00e0 ph\u00ea s\u1eefa \u0111\u00e1', 'ly', 30000, 'bar'], ['\u0110\u1ed3 u\u1ed1ng', 'N\u01b0\u1edbc cam \u00e9p', 'ly', 40000, 'bar'], ['\u0110\u1ed3 u\u1ed1ng', 'Bia H\u00e0 N\u1ed9i', 'lon', 20000, 'bar'], ['\u0110\u1ed3 u\u1ed1ng', 'N\u01b0\u1edbc su\u1ed1i', 'chai', 10000, 'bar'],
];
function nhConfig() {
  const c = getSetting('restaurant') || {};
  const props = Object.assign({}, c.props || {});
  structure().properties.forEach(p => { if (!props[p.id]) props[p.id] = { on: 1, name: 'Nh\u00e0 h\u00e0ng ' + p.name }; });
  return Object.assign({}, c, { props });
}
function nhProp(pid) {
  const p = structure().properties.find(x => x.id === pid);
  if (!p) throw new HttpError(400, 'Ch\u1ecdn c\u01a1 s\u1edf');
  const c = nhConfig().props[pid];
  if (!c || Number(c.on) === 0) throw new HttpError(400, 'C\u01a1 s\u1edf n\u00e0y ch\u01b0a b\u1eadt nh\u00e0 h\u00e0ng');
  return p;
}
const nhItems = oid => all('order_items').filter(i => i.order_id === oid);
const nhBilled = i => i.status !== 'huy' && i.status !== 'cho';
function nhRecalc(o) {
  const items = nhItems(o.id);
  const sub = items.filter(nhBilled).reduce((s, i) => s + (+i.amount || 0), 0);
  const disc = Math.min(sub, o.discount_pct ? Math.round(sub * o.discount_pct / 100) : Math.round(+o.discount || 0));
  const base = sub - disc;
  const sur = o.surcharge_pct ? Math.round(base * o.surcharge_pct / 100) : Math.round(+o.surcharge || 0);
  const vat = Math.round((base + sur) * (+o.vat_pct || 0) / 100);
  Object.assign(o, { subtotal: sub, discount: disc, surcharge: sur, vat, total: base + sur + vat, updated_at: nowStr() });
  update('orders', o);
  return o;
}
function nhLog(o, user, action, detail) {
  insert('order_logs', { order_id: o.id, code: o.code, at: nowStr(), username: user || '', action, detail: typeof detail === 'string' ? detail : JSON.stringify(detail || '') });
}
function nhItemAmt(price, qty, pct) { return Math.round(price * qty * (1 - Math.min(100, Math.max(0, +pct || 0)) / 100)); }
function shapeItem(i) { return { id: i.id, menuId: i.menu_id, name: i.name, price: i.price, qty: i.qty, discPct: i.disc_pct || 0, amount: i.amount, note: i.note || '', status: i.status, round: i.round || 1, source: i.source || 'nv', station: i.station || 'bep', by: i.created_by, at: i.created_at, doneAt: i.done_at || '', voidNote: i.void_note || '' }; }
function shapeOrder(o, withItems) {
  const t = o.table_id ? all('res_tables').find(x => x.id === o.table_id) : null, r = o.room_id ? all('rooms').find(x => x.id === o.room_id) : null;
  const out = { id: o.id, code: o.code, pid: o.property_id, kind: o.kind, tableId: o.table_id || 0, tableName: t ? t.name : '', area: t ? t.area || '' : '', roomId: o.room_id || '', roomName: r ? r.name : '',
    bookingId: o.booking_id || 0, guestName: o.guest_name || '', guests: o.guests || 0, status: o.status, sub: o.subtotal || 0, discountPct: o.discount_pct || 0, discount: o.discount || 0,
    surchargePct: o.surcharge_pct || 0, surcharge: o.surcharge || 0, surchargeNote: o.surcharge_note || '', vatPct: o.vat_pct || 0, vat: o.vat || 0, total: o.total || 0, method: o.method || '',
    paidAt: o.paid_at || '', paidBy: o.paid_by || '', note: o.note || '', createdAt: o.created_at, createdBy: o.created_by, updatedAt: o.updated_at || '', bookingCode: '',
    joinIds: nhJoins(o), reserveAt: o.reserve_at || '' };
  if (out.joinIds.length) { const tb = indexOf('res_tables', 'id'); out.joinNames = out.joinIds.map(id => (tb[id] || {}).name || ''); }
  if (o.booking_id) { const b = all('bookings').find(x => x.id === o.booking_id); if (b) out.bookingCode = b.code; }
  if (withItems !== false) out.items = nhItems(o.id).sort((a, c) => a.id - c.id).map(shapeItem);
  return out;
}
/* B\u00e0n gh\u00e9p: m\u1ed9t \u0111\u01a1n c\u00f3 b\u00e0n ch\u00ednh (table_id) v\u00e0 c\u00e1c b\u00e0n gh\u00e9p th\u00eam (join_ids "3,4,5") cho \u0111o\u00e0n ng\u1ed3i nhi\u1ec1u b\u00e0n */
const nhJoins = o => String(o.join_ids || '').split(',').map(Number).filter(x => x > 0);
const nhAllTables = o => (o.table_id ? [o.table_id] : []).concat(nhJoins(o));
function nhTableOrder(tid, exceptId) { return all('orders').find(o => o.status === 'mo' && o.id !== exceptId && nhAllTables(o).indexOf(tid) >= 0); }
function nhTableName(o) { const tb = indexOf('res_tables', 'id'); return nhAllTables(o).map(id => (tb[id] || {}).name || '').filter(Boolean).join(' + '); }
function nhFind(id) { const o = all('orders').find(x => x.id === id); if (!o) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y \u0111\u01a1n'); return o; }
function nhOpen(id) { const o = nhFind(id); if (o.status !== 'mo') throw new HttpError(400, '\u0110\u01a1n ' + o.code + ' \u0111\u00e3 \u0111\u00f3ng, kh\u00f4ng s\u1eeda \u0111\u01b0\u1ee3c'); return o; }
function nhCode() {
  const d = today().replace(/-/g, '').slice(2), pre = 'NH' + d + '-';
  const n = all('orders').filter(o => String(o.code).indexOf(pre) === 0).reduce((m, o) => Math.max(m, parseInt(String(o.code).slice(pre.length), 10) || 0), 0);
  return pre + String(n + 1).padStart(3, '0');
}
function nhInhouse(pid) {
  const rooms = indexOf('rooms', 'id');
  return all('bookings').filter(b => b.status === 'checkedin' && (!pid || b.property_id === pid)).map(b => ({ bookingId: b.id, code: b.code, guest: b.guest_name,
    rooms: roomList(b).map(id => ({ id, name: (rooms[id] || {}).name || id })) })).filter(x => x.rooms.length);
}
/* Th\u00eam m\u1ed9t l\u01b0\u1ee3t g\u1ecdi m\u00f3n v\u00e0o \u0111\u01a1n. status: 'moi' (g\u1eedi b\u1ebfp ngay) ho\u1eb7c 'cho' (kh\u00e1ch t\u1ef1 g\u1ecdi qua QR, ch\u1edd nh\u00e2n vi\u00ean x\u00e1c nh\u1eadn) */
function nhAddRound(o, list, user, status, source) {
  if (!Array.isArray(list) || !list.length) throw new HttpError(400, 'Ch\u01b0a ch\u1ecdn m\u00f3n');
  if (list.length > 60) throw new HttpError(400, 'T\u1ed1i \u0111a 60 m\u00f3n m\u1ed7i l\u1ea7n g\u1ecdi');
  const menu = indexOf('menu', 'id');
  const round = nhItems(o.id).reduce((m, i) => Math.max(m, i.round || 1), 0) + 1;
  let next = nextId('order_items');
  const rows = list.map(it => {
    const m = menu[+it.menuId];
    if (!m || m.property_id !== o.property_id || Number(m.active) === 0) throw new HttpError(400, 'M\u00f3n kh\u00f4ng c\u00f2n b\u00e1n, vui l\u00f2ng t\u1ea3i l\u1ea1i th\u1ef1c \u0111\u01a1n');
    const qty = Math.round(+it.qty || 0);
    if (!(qty > 0) || qty > 99) throw new HttpError(400, 'S\u1ed1 l\u01b0\u1ee3ng m\u00f3n ' + m.name + ' kh\u00f4ng h\u1ee3p l\u1ec7');
    const pct = Math.min(100, Math.max(0, Math.round(+it.discPct || 0)));
    return { id: next++, order_id: o.id, code: o.code, menu_id: m.id, name: m.name, price: +m.price || 0, qty, disc_pct: pct, amount: nhItemAmt(+m.price || 0, qty, pct),
      note: String(it.note || '').slice(0, 120), status, round, source: source || 'nv', station: m.station || 'bep', created_by: user, created_at: nowStr(), done_at: '', void_note: '' };
  });
  insertMany('order_items', rows);
  nhLog(o, user, source === 'qr' ? 'khach-goi-mon' : 'goi-mon', { round, items: rows.map(r => r.qty + ' ' + r.name + (r.note ? ' (' + r.note + ')' : '')).join(', ') });
  nhRecalc(o);
  return round;
}
function nhNewOrder(b, user, pid) {
  const kind = NH_KIND[b.kind] ? b.kind : 'ban';
  let table = null, roomId = '', bookingId = 0;
  if (kind === 'ban') {
    table = all('res_tables').find(t => t.id === +b.tableId && t.property_id === pid && Number(t.active) !== 0);
    if (!table) throw new HttpError(400, 'Ch\u1ecdn b\u00e0n');
    const busy = nhTableOrder(table.id);
    if (busy) return busy;
  }
  const joins = [];
  if (kind === 'ban' && Array.isArray(b.joinIds)) b.joinIds.map(Number).forEach(id => {
    if (id === table.id || joins.indexOf(id) >= 0) return;
    const t = all('res_tables').find(x => x.id === id && x.property_id === pid && Number(x.active) !== 0);
    if (!t) throw new HttpError(400, 'B\u00e0n gh\u00e9p kh\u00f4ng h\u1ee3p l\u1ec7');
    const bz = nhTableOrder(id); if (bz) throw new HttpError(400, t.name + ' \u0111ang c\u00f3 kh\u00e1ch (' + bz.code + ')');
    joins.push(id);
  });
  if (kind === 'phong') {
    const r = all('rooms').find(x => x.id === String(b.roomId) && x.property_id === pid);
    if (!r) throw new HttpError(400, 'Ch\u1ecdn ph\u00f2ng');
    roomId = r.id;
    const busy = all('orders').find(o => o.status === 'mo' && o.kind === 'phong' && o.room_id === roomId);
    if (busy) return busy;
    const st = nhInhouse(pid).find(x => x.rooms.some(y => y.id === roomId));
    if (st) bookingId = st.bookingId;
  }
  const c = nhConfig();
  const o = insert('orders', { id: nextId('orders'), code: nhCode(), property_id: pid, kind, table_id: table ? table.id : 0, room_id: roomId, booking_id: bookingId,
    guest_name: String(b.guestName || '').slice(0, 60), guests: Math.max(0, Math.min(200, Math.round(+b.guests || 0))), status: 'mo', subtotal: 0, discount_pct: 0, discount: 0,
    surcharge_pct: +c.surchargePct || 0, surcharge: 0, surcharge_note: c.surchargePct ? 'Ph\u1ee5 thu d\u1ecbch v\u1ee5' : '', vat_pct: +c.vatPct || 0, vat: 0, total: 0, method: '', paid_at: '', paid_by: '', usage_id: 0,
    note: String(b.note || '').slice(0, 200), created_by: user, created_at: nowStr(), updated_at: nowStr(),
    join_ids: joins.join(','), reserve_at: /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(String(b.reserveAt || '')) ? b.reserveAt : '' });
  nhLog(o, user, 'mo-don', NH_KIND[kind] + (table ? ' \u00b7 ' + nhTableName(o) : '') + (roomId ? ' \u00b7 ph\u00f2ng ' + roomId : '') + (o.reserve_at ? ' \u00b7 \u0111\u1eb7t tr\u01b0\u1edbc ' + o.reserve_at : '') + (o.guest_name ? ' \u00b7 ' + o.guest_name : ''));
  return o;
}
function nhTables(pid) { return all('res_tables').filter(t => t.property_id === pid).sort((a, c) => (a.sort || 0) - (c.sort || 0)).map(t => ({ id: t.id, name: t.name, area: t.area || '', seats: t.seats || 0, active: Number(t.active) !== 0 ? 1 : 0, shape: t.shape || '', x: +t.pos_x || 0, y: +t.pos_y || 0, w: +t.pos_w || 0, h: +t.pos_h || 0, rot: +t.pos_r || 0 })); }
function nhRotN(v) { v = Math.round(Number(v) || 0) % 360; return v < 0 ? v + 360 : v; }
function nhMenu(pid) { return all('menu').filter(m => m.property_id === pid).sort((a, c) => (a.sort || 0) - (c.sort || 0)).map(m => ({ id: m.id, group: m.group, name: m.name, price: +m.price || 0, unit: m.unit || '', image: m.image || '', station: m.station || 'bep', desc: m.desc || '', active: Number(m.active) !== 0 ? 1 : 0 })); }
/* \u1ea2nh m\u00f3n: nh\u1eadn link b\u1ea5t k\u1ef3; link chia s\u1ebb Google Drive \u0111\u1ed5i sang link \u1ea3nh hi\u1ec3n th\u1ecb tr\u1ef1c ti\u1ebfp */
function nhImg(u) {
  u = String(u || '').trim();
  const m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  if (m) return 'https://lh3.googleusercontent.com/d/' + m[1];
  return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u.slice(0, 400) : '';
}
const nhLinkTok = (k, id) => publicToken('nh:' + k + ':' + id);

/* S\u1ed1 li\u1ec7u nhanh c\u1ee7a nh\u00e0 h\u00e0ng h\u00f4m nay (hi\u1ec7n tr\u00ean m\u00e0n h\u00ecnh b\u00e1n h\u00e0ng) */
function nhStats(pid) {
  const t = today(), list = all('orders').filter(o => o.property_id === pid);
  const paid = list.filter(o => (o.status === 'da-tt' || o.status === 'ghi-phong') && String(o.paid_at).slice(0, 10) === t), open = list.filter(o => o.status === 'mo');
  return { revenue: paid.reduce((s, o) => s + (+o.total || 0), 0), orders: paid.length, guests: paid.reduce((s, o) => s + (+o.guests || 0), 0), open: open.length, openValue: open.reduce((s, o) => s + (+o.total || 0), 0) };
}
/* T\u1ed5ng quan nh\u00e0 h\u00e0ng cho trang T\u1ed5ng quan: h\u00f4m nay, th\u00e1ng n\u00e0y, 14 ng\u00e0y, t\u1eebng c\u01a1 s\u1edf, m\u00f3n b\u00e1n ch\u1ea1y */
route('GET', '/api/nh/summary', RES, req => {
  const c = nhConfig(), t = today(), mon = t.slice(0, 7), from14 = addDays(t, -13);
  const props = structure().properties.filter(p => c.props[p.id] && Number(c.props[p.id].on) !== 0);
  const ok = {}; props.forEach(p => { ok[p.id] = 1; });
  const orders = all('orders').filter(o => ok[o.property_id]);
  const paid = orders.filter(o => o.status === 'da-tt' || o.status === 'ghi-phong'), day = o => String(o.paid_at).slice(0, 10);
  const sum = l => l.reduce((s, o) => s + (+o.total || 0), 0);
  const pT = paid.filter(o => day(o) === t), pM = paid.filter(o => day(o).slice(0, 7) === mon), open = orders.filter(o => o.status === 'mo');
  const prevMon = addDays(mon + '-01', -1).slice(0, 7), pP = paid.filter(o => day(o).slice(0, 7) === prevMon && +day(o).slice(8) <= +t.slice(8));
  const days = []; for (let d = from14; d <= t; d = addDays(d, 1)) days.push({ date: d, revenue: sum(paid.filter(o => day(o) === d)) });
  const ids = {}; pM.forEach(o => { ids[o.id] = 1; });
  const items = {}; all('order_items').forEach(i => { if (!ids[i.order_id] || i.status === 'huy' || i.status === 'cho') return; const k = i.name; if (!items[k]) items[k] = { name: k, qty: 0, amount: 0 }; items[k].qty += i.qty; items[k].amount += i.amount; });
  return {
    today: { revenue: sum(pT), orders: pT.length, room: sum(pT.filter(o => o.status === 'ghi-phong')), open: open.length, openValue: sum(open) },
    month: { revenue: sum(pM), orders: pM.length, avg: pM.length ? Math.round(sum(pM) / pM.length) : 0, room: sum(pM.filter(o => o.status === 'ghi-phong')), prev: sum(pP) },
    days, top: Object.keys(items).map(k => items[k]).sort((a, b) => b.amount - a.amount).slice(0, 5),
    props: props.map(p => ({ pid: p.id, name: c.props[p.id].name, color: p.color, today: sum(pT.filter(o => o.property_id === p.id)), month: sum(pM.filter(o => o.property_id === p.id)), open: open.filter(o => o.property_id === p.id).length }))
  };
});
route('GET', '/api/nh/state', RES, req => {
  const c = nhConfig(), pid = req.query.pid || Object.keys(c.props).find(k => Number(c.props[k].on) !== 0);
  nhProp(pid);
  const open = all('orders').filter(o => o.status === 'mo' && o.property_id === pid).map(o => shapeOrder(o));
  return { pid, config: c, tables: nhTables(pid), menu: nhMenu(pid), orders: open, inhouse: nhInhouse(pid), today: today(), stats: nhStats(pid), decor: (c.decor || {})[pid] || [] };
});
/* Theo d\u00f5i nhanh: ch\u1ec9 \u0111\u01a1n \u0111ang m\u1edf (POS t\u1ef1 l\u00e0m m\u1edbi) */
/* Th\u00f4ng b\u00e1o to\u00e0n \u1ee9ng d\u1ee5ng: m\u00f3n kh\u00e1ch g\u1ecdi qua QR ch\u1edd x\u00e1c nh\u1eadn (qu\u1ea3n l\u00fd, thu ng\u00e2n) v\u00e0 m\u00f3n m\u1edbi g\u1eedi b\u1ebfp (b\u1ebfp) */
route('GET', '/api/nh/alerts', KIT, req => {
  const c = nhConfig(), on = {}; Object.keys(c.props).forEach(k => { if (Number(c.props[k].on) !== 0) on[k] = 1; });
  const ords = {}; all('orders').forEach(o => { if (o.status === 'mo' && on[o.property_id]) ords[o.id] = o; });
  const tb = indexOf('res_tables', 'id'), rm = indexOf('rooms', 'id'), pn = {}; structure().properties.forEach(p => { pn[p.id] = p.name; });
  const place = o => o.table_id ? nhTableName(o) : o.room_id ? 'Ph\u00f2ng ' + ((rm[o.room_id] || {}).name || o.room_id) : 'Mang v\u1ec1';
  const qr = {}, kit = {}, since = Utilities.formatDate(new Date(Date.now() - 20 * 60000), TZ, 'yyyy-MM-dd HH:mm:ss'); let maxId = 0;
  all('order_items').forEach(i => {
    const o = ords[i.order_id]; if (!o) return;
    const wait = i.status === 'cho', autoQr = !wait && i.source === 'qr' && i.status !== 'huy' && String(i.created_at) >= since;
    if (wait || autoQr) { const k = o.id + (wait ? 'w' : 'a'); if (!qr[k]) qr[k] = { orderId: o.id, pid: o.property_id, propName: pn[o.property_id] || '', place: place(o), n: 0, items: [], at: i.created_at, maxId: 0, wait }; qr[k].n += i.qty; qr[k].items.push(i.qty + ' ' + i.name); qr[k].maxId = Math.max(qr[k].maxId, i.id); if (i.created_at > qr[k].at) qr[k].at = i.created_at; }
    if (i.status === 'moi') { const k = o.property_id + '|' + (i.station || 'bep'); if (!kit[k]) kit[k] = { pid: o.property_id, station: i.station || 'bep', n: 0, maxId: 0, places: {} }; kit[k].n += i.qty; kit[k].maxId = Math.max(kit[k].maxId, i.id); kit[k].places[place(o)] = 1; }
    maxId = Math.max(maxId, i.id);
  });
  const role = req.user.role;
  return { qr: role === 'kitchen' ? [] : Object.keys(qr).map(k => qr[k]).sort((a, b) => (a.at < b.at ? -1 : 1)), kitchen: Object.keys(kit).map(k => Object.assign(kit[k], { places: Object.keys(kit[k].places) })), now: nowStr() };
});
route('GET', '/api/nh/live', RES, req => ({ orders: all('orders').filter(o => o.status === 'mo' && o.property_id === req.query.pid).map(o => shapeOrder(o)), inhouse: nhInhouse(req.query.pid), stats: nhStats(req.query.pid) }));
route('PUT', '/api/nh/config', ADMIN, req => {
  const b = req.body || {}, cur = getSetting('restaurant') || {};
  const props = {};
  structure().properties.forEach(p => { const x = (b.props || {})[p.id] || {}; props[p.id] = { on: x.on ? 1 : 0, name: String(x.name || ('Nh\u00e0 h\u00e0ng ' + p.name)).slice(0, 60) }; });
  const pc = v => Math.max(0, Math.min(30, Math.round(+v || 0)));
  const v = Object.assign({}, cur, { props, vatPct: pc(b.vatPct), surchargePct: pc(b.surchargePct), qrOrder: b.qrOrder !== false, qrAuto: !!b.qrAuto, kitchenPrint: b.kitchenPrint !== false,
    paper: b.paper === 'a5' ? 'a5' : '80mm', footer: String(b.footer || '').slice(0, 200), wifi: String(b.wifi || '').slice(0, 80),
    menuPage: /^https:\/\/[^\s"'<>?#]+$/.test(String(b.menuPage || '').trim()) ? String(b.menuPage).trim() : '',
    logo: nhImg(b.logo), font: ['Be Vietnam Pro', 'Roboto', 'Noto Serif', 'Lora', 'Roboto Mono', 'Arial'].indexOf(b.font) >= 0 ? b.font : 'Be Vietnam Pro' });
  setSetting('restaurant', v);
  log(req.user.username, 'cai-dat-nha-hang', '');
  return { config: nhConfig() };
});
/* L\u01b0u danh s\u00e1ch b\u00e0n v\u00e0 th\u1ef1c \u0111\u01a1n c\u1ee7a m\u1ed9t c\u01a1 s\u1edf */
route('PUT', '/api/nh/setup', ADMIN, req => {
  const b = req.body || {}, pid = String(b.pid || ''); nhProp(pid);
  const s = v => String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
  const usedT = {}, usedM = {};
  all('orders').forEach(o => nhAllTables(o).forEach(id => { usedT[id] = 1; }));
  all('order_items').forEach(i => { usedM[i.menu_id] = 1; });
  if (Array.isArray(b.tables)) {
    if (b.tables.length > 200) throw new HttpError(400, 'T\u1ed1i \u0111a 200 b\u00e0n');
    const keep = {}; let next = nextId('res_tables');
    b.tables.forEach((t, i) => {
      const pc = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round((+v || 0) * 10) / 10));
      const row = { property_id: pid, name: s(t.name).slice(0, 30), area: s(t.area).slice(0, 30), seats: Math.max(0, Math.min(99, Math.round(+t.seats || 0))), active: t.active === 0 || t.active === false ? 0 : 1, sort: i,
        shape: ['vuong', 'tron', 'dai'].indexOf(t.shape) >= 0 ? t.shape : '', pos_x: pc(t.x, 0, 98), pos_y: pc(t.y, 0, 98), pos_w: t.w ? pc(t.w, 4, 60) : 0, pos_h: t.h ? pc(t.h, 4, 60) : 0, pos_r: nhRotN(t.rot) };
      if (!row.name) throw new HttpError(400, 'B\u00e0n \u1edf d\u00f2ng ' + (i + 1) + ' ch\u01b0a c\u00f3 t\u00ean');
      const cur = t.id ? all('res_tables').find(x => x.id === +t.id && x.property_id === pid) : null;
      if (cur) { Object.assign(cur, row); update('res_tables', cur); keep[cur.id] = 1; } else { const o = insert('res_tables', Object.assign({ id: next++ }, row)); keep[o.id] = 1; }
    });
    all('res_tables').filter(x => x.property_id === pid && !keep[x.id] && usedT[x.id]).forEach(x => { if (Number(x.active) !== 0) { x.active = 0; update('res_tables', x); } });
    if (all('orders').some(o => o.status === 'mo' && o.table_id && !keep[o.table_id] && all('res_tables').some(t => t.id === o.table_id && t.property_id === pid))) throw new HttpError(400, 'C\u00f3 b\u00e0n \u0111ang c\u00f3 kh\u00e1ch, kh\u00f4ng x\u00f3a \u0111\u01b0\u1ee3c');
    removeWhere('res_tables', x => x.property_id === pid && !keep[x.id] && !usedT[x.id]);
  }
  if (Array.isArray(b.menu)) {
    if (b.menu.length > 500) throw new HttpError(400, 'T\u1ed1i \u0111a 500 m\u00f3n');
    const keep = {}; let next = nextId('menu');
    b.menu.forEach((m, i) => {
      const img = s(m.image);
      const row = { property_id: pid, group: s(m.group).slice(0, 40) || 'Kh\u00e1c', name: s(m.name).slice(0, 80), price: Math.max(0, Math.round(+m.price || 0)), unit: s(m.unit).slice(0, 20),
        image: nhImg(img), station: m.station === 'bar' ? 'bar' : 'bep', desc: s(m.desc).slice(0, 160), active: m.active === 0 || m.active === false ? 0 : 1, sort: i };
      if (!row.name) throw new HttpError(400, 'M\u00f3n \u1edf d\u00f2ng ' + (i + 1) + ' ch\u01b0a c\u00f3 t\u00ean');
      const cur = m.id ? all('menu').find(x => x.id === +m.id && x.property_id === pid) : null;
      if (cur) { Object.assign(cur, row); update('menu', cur); keep[cur.id] = 1; } else { const o = insert('menu', Object.assign({ id: next++ }, row)); keep[o.id] = 1; }
    });
    all('menu').filter(x => x.property_id === pid && !keep[x.id] && usedM[x.id]).forEach(x => { if (Number(x.active) !== 0) { x.active = 0; update('menu', x); } });
    removeWhere('menu', x => x.property_id === pid && !keep[x.id] && !usedM[x.id]);
  }
  if (Array.isArray(b.decor)) {
    const pc = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round((+v || 0) * 10) / 10));
    const cur = getSetting('restaurant') || {}, dec = Object.assign({}, cur.decor || {});
    dec[pid] = b.decor.slice(0, 60).map(d => ({ area: s(d.area).slice(0, 30), label: s(d.label).slice(0, 30) || 'Khu v\u1ef1c', kind: ['quay', 'bar', 'cua', 'wc', 'bep', 'san-khau', 'tivi', 'cay', 'cau-thang', 'ho-boi', 'kho', 'khac'].indexOf(d.kind) >= 0 ? d.kind : 'khac', x: pc(d.x, 0, 98), y: pc(d.y, 0, 98), w: pc(d.w || 14, 3, 100), h: pc(d.h || 10, 3, 100), rot: nhRotN(d.rot) }));
    setSetting('restaurant', Object.assign({}, cur, { decor: dec }));
  }
  log(req.user.username, 'danh-muc-nha-hang', { pid, tables: (b.tables || []).length, menu: (b.menu || []).length });
  return { tables: nhTables(pid), menu: nhMenu(pid), decor: ((getSetting('restaurant') || {}).decor || {})[pid] || [] };
});
/* T\u1ea1o nhanh 8 b\u00e0n v\u00e0 th\u1ef1c \u0111\u01a1n m\u1eabu cho c\u01a1 s\u1edf ch\u01b0a c\u00f3 d\u1eef li\u1ec7u */
route('POST', '/api/nh/seed', ADMIN, req => {
  const pid = String((req.body || {}).pid || ''); nhProp(pid);
  if (!all('res_tables').some(t => t.property_id === pid)) {
    let n = nextId('res_tables');
    insertMany('res_tables', Array.from({ length: 8 }, (_, i) => ({ id: n++, property_id: pid, name: 'B\u00e0n ' + (i + 1), area: i < 6 ? 'Trong nh\u00e0' : 'S\u00e2n v\u01b0\u1eddn', seats: 4, active: 1, sort: i })));
  }
  if (!all('menu').some(m => m.property_id === pid)) {
    let n = nextId('menu');
    insertMany('menu', NH_MENU_MAU.map((x, i) => ({ id: n++, property_id: pid, group: x[0], name: x[1], unit: x[2], price: x[3], station: x[4] || 'bep', image: '', desc: '', active: 1, sort: i })));
  }
  return { tables: nhTables(pid), menu: nhMenu(pid) };
});
route('POST', '/api/nh/orders', RES, req => {
  const b = req.body || {}, pid = String(b.pid || ''); nhProp(pid);
  const o = nhNewOrder(b, req.user.username, pid);
  if (b.items && b.items.length) nhAddRound(o, b.items, req.user.username, 'moi', 'nv');
  return { order: shapeOrder(o) };
});
route('POST', '/api/nh/orders/:id/items', RES, req => {
  const o = nhOpen(intId(req.params));
  const round = nhAddRound(o, (req.body || {}).items, req.user.username, 'moi', 'nv');
  return { order: shapeOrder(o), round };
});
/* X\u00e1c nh\u1eadn c\u00e1c m\u00f3n kh\u00e1ch t\u1ef1 g\u1ecdi qua QR: chuy\u1ec3n xu\u1ed1ng b\u1ebfp */
route('POST', '/api/nh/orders/:id/confirm', RES, req => {
  const o = nhOpen(intId(req.params)), ids = (req.body || {}).reject || [];
  const cho = nhItems(o.id).filter(i => i.status === 'cho');
  if (!cho.length) throw new HttpError(409, 'C\u00e1c m\u00f3n QR c\u1ee7a \u0111\u01a1n n\u00e0y \u0111\u00e3 \u0111\u01b0\u1ee3c x\u00e1c nh\u1eadn ho\u1eb7c t\u1eeb ch\u1ed1i \u1edf tab/m\u00e1y kh\u00e1c');
  cho.forEach(i => { if (ids.indexOf(i.id) >= 0) { i.status = 'huy'; i.void_note = 'Kh\u00f4ng nh\u1eadn m\u00f3n kh\u00e1ch g\u1ecdi'; } else i.status = 'moi'; update('order_items', i); });
  nhLog(o, req.user.username, 'xac-nhan-qr', cho.length + ' m\u00f3n' + (ids.length ? ', t\u1eeb ch\u1ed1i ' + ids.length : ''));
  nhRecalc(o);
  return { order: shapeOrder(o) };
});
route('PUT', '/api/nh/orders/:id/items/:iid', RES, req => {
  const o = nhOpen(intId(req.params)), b = req.body || {}, it = nhItems(o.id).find(i => i.id === parseInt(req.params.iid, 10));
  if (!it || it.status === 'huy') throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y m\u00f3n');
  if (b.void) {
    const why = String(b.reason || '').trim();
    if (!why) throw new HttpError(400, 'Nh\u1eadp l\u00fd do h\u1ee7y m\u00f3n');
    if (it.status === 'xong' && req.user.role !== 'admin') throw new HttpError(403, 'M\u00f3n b\u1ebfp \u0111\u00e3 l\u00e0m xong, ch\u1ec9 qu\u1ea3n l\u00fd m\u1edbi h\u1ee7y \u0111\u01b0\u1ee3c');
    it.status = 'huy'; it.void_note = why.slice(0, 120); update('order_items', it);
    nhLog(o, req.user.username, 'huy-mon', it.qty + ' ' + it.name + ' \u00b7 ' + why);
  } else {
    const before = it.qty + ' ' + it.name + (it.disc_pct ? ' -' + it.disc_pct + '%' : '');
    if (b.qty !== undefined) {
      const q = Math.round(+b.qty || 0);
      if (!(q > 0) || q > 99) throw new HttpError(400, 'S\u1ed1 l\u01b0\u1ee3ng kh\u00f4ng h\u1ee3p l\u1ec7');
      if (q < it.qty && it.status !== 'cho' && it.status !== 'moi' && req.user.role !== 'admin') throw new HttpError(403, 'M\u00f3n \u0111\u00e3 l\u00e0m xong, mu\u1ed1n gi\u1ea3m s\u1ed1 l\u01b0\u1ee3ng h\u00e3y h\u1ee7y m\u00f3n k\u00e8m l\u00fd do');
      it.qty = q;
    }
    if (b.discPct !== undefined) it.disc_pct = Math.min(100, Math.max(0, Math.round(+b.discPct || 0)));
    if (b.note !== undefined) it.note = String(b.note || '').slice(0, 120);
    it.amount = nhItemAmt(it.price, it.qty, it.disc_pct);
    update('order_items', it);
    nhLog(o, req.user.username, 'sua-mon', before + ' \u2192 ' + it.qty + ' ' + it.name + (it.disc_pct ? ' -' + it.disc_pct + '%' : '') + (it.note ? ' (' + it.note + ')' : ''));
  }
  nhRecalc(o);
  return { order: shapeOrder(o) };
});
route('PUT', '/api/nh/orders/:id', RES, req => {
  const o = nhOpen(intId(req.params)), b = req.body || {}, ch = [];
  const pc = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));
  const maxD = req.user.role === 'admin' ? 100 : Math.max(+(getSetting('policy').maxDiscountPct) || 10, 0);
  if (b.discountPct !== undefined || b.discount !== undefined) {
    const p = pc(b.discountPct, 100), a = p ? 0 : Math.max(0, Math.round(+b.discount || 0));
    if (p > maxD) throw new HttpError(403, 'Gi\u1ea3m t\u1ed1i \u0111a ' + maxD + '% (qu\u1ea3n l\u00fd m\u1edbi gi\u1ea3m nhi\u1ec1u h\u01a1n)');
    if (a && o.subtotal && a > o.subtotal * maxD / 100) throw new HttpError(403, 'Gi\u1ea3m t\u1ed1i \u0111a ' + maxD + '% t\u1ed5ng \u0111\u01a1n (qu\u1ea3n l\u00fd m\u1edbi gi\u1ea3m nhi\u1ec1u h\u01a1n)');
    o.discount_pct = p; o.discount = a; ch.push('gi\u1ea3m ' + (p ? p + '%' : money(a)));
  }
  if (b.surchargePct !== undefined || b.surcharge !== undefined) { o.surcharge_pct = pc(b.surchargePct, 50); o.surcharge = o.surcharge_pct ? 0 : Math.max(0, Math.round(+b.surcharge || 0)); ch.push('ph\u1ee5 thu ' + (o.surcharge_pct ? o.surcharge_pct + '%' : money(o.surcharge))); }
  if (b.surchargeNote !== undefined) o.surcharge_note = String(b.surchargeNote || '').slice(0, 60);
  if (b.vatPct !== undefined) { o.vat_pct = pc(b.vatPct, 20); ch.push('VAT ' + o.vat_pct + '%'); }
  if (b.guests !== undefined) o.guests = pc(b.guests, 200);
  if (b.guestName !== undefined) o.guest_name = String(b.guestName || '').slice(0, 60);
  if (b.note !== undefined) o.note = String(b.note || '').slice(0, 200);
  if (ch.length) nhLog(o, req.user.username, 'sua-don', ch.join(', '));
  nhRecalc(o);
  return { order: shapeOrder(o) };
});
route('POST', '/api/nh/orders/:id/move', RES, req => {
  const o = nhOpen(intId(req.params)), t = all('res_tables').find(x => x.id === +(req.body || {}).tableId && x.property_id === o.property_id && Number(x.active) !== 0);
  if (!t) throw new HttpError(400, 'Ch\u1ecdn b\u00e0n m\u1edbi');
  if (nhAllTables(o).indexOf(t.id) >= 0 && o.table_id !== t.id) { o.join_ids = nhJoins(o).filter(x => x !== t.id).concat(o.table_id ? [o.table_id] : []).join(','); }
  else if (nhTableOrder(t.id, o.id)) throw new HttpError(400, t.name + ' \u0111ang c\u00f3 kh\u00e1ch. D\u00f9ng \u201cG\u1ed9p b\u00e0n\u201d n\u1ebfu mu\u1ed1n g\u1ed9p chung h\u00f3a \u0111\u01a1n.');
  const old = (all('res_tables').find(x => x.id === o.table_id) || {}).name || NH_KIND[o.kind];
  o.kind = 'ban'; o.table_id = t.id; o.room_id = ''; nhRecalc(o);
  nhLog(o, req.user.username, 'chuyen-ban', old + ' \u2192 ' + t.name);
  return { order: shapeOrder(o) };
});
route('POST', '/api/nh/orders/:id/merge', RES, req => {
  const src = nhOpen(intId(req.params)), dst = nhOpen(+(req.body || {}).intoId);
  if (src.id === dst.id || src.property_id !== dst.property_id) throw new HttpError(400, 'Ch\u1ecdn \u0111\u01a1n kh\u00e1c \u0111\u1ec3 g\u1ed9p');
  nhItems(src.id).forEach(i => { i.order_id = dst.id; i.code = dst.code; update('order_items', i); });
  dst.guests = (dst.guests || 0) + (src.guests || 0);
  const jn = nhJoins(dst); nhAllTables(src).forEach(id => { if (id !== dst.table_id && jn.indexOf(id) < 0) jn.push(id); }); dst.join_ids = jn.join(',');
  src.join_ids = '';
  src.status = 'gop'; src.note = ('G\u1ed9p v\u00e0o ' + dst.code + '. ' + (src.note || '')).slice(0, 200);
  nhRecalc(src); nhRecalc(dst);
  nhLog(src, req.user.username, 'gop-ban', 'G\u1ed9p v\u00e0o ' + dst.code); nhLog(dst, req.user.username, 'gop-ban', 'Nh\u1eadn m\u00f3n t\u1eeb ' + src.code + ' \u00b7 b\u00e0n: ' + nhTableName(dst));
  return { order: shapeOrder(dst) };
});
/* Gh\u00e9p th\u00eam b\u00e0n tr\u1ed1ng v\u00e0o \u0111\u01a1n, ho\u1eb7c b\u1ecf b\u1edbt b\u00e0n gh\u00e9p (kh\u00e1ch \u0111o\u00e0n chuy\u1ec3n ch\u1ed7) */
route('POST', '/api/nh/orders/:id/join', RES, req => {
  const o = nhOpen(intId(req.params)), b = req.body || {};
  if (o.kind !== 'ban') throw new HttpError(400, 'Ch\u1ec9 gh\u00e9p b\u00e0n cho \u0111\u01a1n t\u1ea1i b\u00e0n');
  let jn = nhJoins(o);
  const add = (b.add || []).map(Number), rem = (b.remove || []).map(Number);
  add.forEach(id => {
    if (id === o.table_id || jn.indexOf(id) >= 0) return;
    const t = all('res_tables').find(x => x.id === id && x.property_id === o.property_id && Number(x.active) !== 0);
    if (!t) throw new HttpError(400, 'B\u00e0n kh\u00f4ng h\u1ee3p l\u1ec7');
    const bz = nhTableOrder(id, o.id); if (bz) throw new HttpError(400, t.name + ' \u0111ang c\u00f3 kh\u00e1ch (' + bz.code + '). D\u00f9ng \u201cG\u1ed9p \u0111\u01a1n\u201d \u0111\u1ec3 g\u1ed9p hai \u0111\u01a1n.');
    jn.push(id);
  });
  jn = jn.filter(id => rem.indexOf(id) < 0);
  if (rem.indexOf(o.table_id) >= 0) { if (!jn.length) throw new HttpError(400, '\u0110\u01a1n ph\u1ea3i c\u00f2n \u00edt nh\u1ea5t m\u1ed9t b\u00e0n'); o.table_id = jn.shift(); }
  const before = nhTableName(o);
  o.join_ids = jn.join(','); nhRecalc(o);
  nhLog(o, req.user.username, 'ghep-ban', before + ' \u2192 ' + nhTableName(o));
  return { order: shapeOrder(o) };
});
/* T\u00e1ch h\u00f3a \u0111\u01a1n: chuy\u1ec3n m\u1ed9t ph\u1ea7n m\u00f3n sang b\u00e0n kh\u00e1c / \u0111\u01a1n kh\u00e1c \u0111\u1ec3 thanh to\u00e1n ri\u00eang */
route('POST', '/api/nh/orders/:id/split', RES, req => {
  const src = nhOpen(intId(req.params)), b = req.body || {}, user = req.user.username;
  const pick = (b.items || []).map(x => ({ id: +x.id, qty: Math.round(+x.qty || 0) })).filter(x => x.qty > 0);
  if (!pick.length) throw new HttpError(400, 'Ch\u1ecdn m\u00f3n c\u1ea7n t\u00e1ch');
  let dst;
  if (b.intoId) { dst = nhOpen(+b.intoId); if (dst.id === src.id || dst.property_id !== src.property_id) throw new HttpError(400, 'Ch\u1ecdn \u0111\u01a1n kh\u00e1c'); }
  else if (b.tableId) {
    const tid = +b.tableId, inSrc = nhAllTables(src).indexOf(tid) >= 0;
    if (inSrc && nhAllTables(src).length < 2) throw new HttpError(400, '\u0110\u01a1n ch\u1ec9 c\u00f3 m\u1ed9t b\u00e0n, ch\u1ecdn b\u00e0n kh\u00e1c');
    if (inSrc) { if (src.table_id === tid) { const j = nhJoins(src); src.table_id = j.shift(); src.join_ids = j.join(','); } else src.join_ids = nhJoins(src).filter(x => x !== tid).join(','); update('orders', src); }
    dst = nhNewOrder({ kind: 'ban', tableId: tid, guestName: src.guest_name }, user, src.property_id);
    if (dst.id === src.id) throw new HttpError(400, 'Ch\u1ecdn b\u00e0n kh\u00e1c');
  } else dst = nhNewOrder({ kind: 'mang-ve', guestName: src.guest_name }, user, src.property_id);
  if (dst.status !== 'mo') throw new HttpError(400, '\u0110\u01a1n nh\u1eadn \u0111\u00e3 \u0111\u00f3ng');
  const items = nhItems(src.id), moved = [];
  let next = nextId('order_items');
  pick.forEach(p => {
    const it = items.find(i => i.id === p.id);
    if (!it || it.status === 'huy') throw new HttpError(400, 'M\u00f3n kh\u00f4ng h\u1ee3p l\u1ec7');
    if (p.qty > it.qty) throw new HttpError(400, 'S\u1ed1 l\u01b0\u1ee3ng t\u00e1ch l\u1edbn h\u01a1n s\u1ed1 \u0111\u00e3 g\u1ecdi: ' + it.name);
    if (p.qty === it.qty) { it.order_id = dst.id; it.code = dst.code; update('order_items', it); }
    else {
      it.qty -= p.qty; it.amount = nhItemAmt(it.price, it.qty, it.disc_pct); update('order_items', it);
      insert('order_items', Object.assign({}, it, { id: next++, order_id: dst.id, code: dst.code, qty: p.qty, amount: nhItemAmt(it.price, p.qty, it.disc_pct) }));
    }
    moved.push(p.qty + ' ' + it.name);
  });
  nhRecalc(src); nhRecalc(dst);
  const where = dst.table_id ? nhTableName(dst) : NH_KIND[dst.kind];
  nhLog(src, user, 'tach-don', 'Sang ' + dst.code + ' (' + where + '): ' + moved.join(', '));
  nhLog(dst, user, 'tach-don', 'Nh\u1eadn t\u1eeb ' + src.code + ': ' + moved.join(', '));
  return { order: shapeOrder(src), other: shapeOrder(dst) };
});
route('POST', '/api/nh/orders/:id/pay', RES, req => {
  const o = nhOpen(intId(req.params)), b = req.body || {}, method = b.method;
  if (!NH_METHOD[method]) throw new HttpError(400, 'Ch\u1ecdn h\u00ecnh th\u1ee9c thanh to\u00e1n');
  const items = nhItems(o.id);
  if (items.some(i => i.status === 'cho')) throw new HttpError(400, 'C\u00f2n m\u00f3n kh\u00e1ch g\u1ecdi qua QR ch\u01b0a x\u00e1c nh\u1eadn');
  if (!items.some(nhBilled)) throw new HttpError(400, '\u0110\u01a1n ch\u01b0a c\u00f3 m\u00f3n n\u00e0o');
  nhRecalc(o);
  if (method === 'ghi-phong') {
    const bk = all('bookings').find(x => x.id === +b.bookingId);
    if (!bk || bk.status !== 'checkedin') throw new HttpError(400, 'Ch\u1ec9 ghi v\u00e0o ph\u00f2ng \u0111ang c\u00f3 kh\u00e1ch \u1edf (\u0111\u00e3 nh\u1eadn ph\u00f2ng)');
    const label = o.table_id ? ((all('res_tables').find(t => t.id === o.table_id) || {}).name || '') : NH_KIND[o.kind];
    const u = insert('usages', { id: nextId('usages'), booking_id: bk.id, code: bk.code, service_id: 0, group: 'Nh\u00e0 h\u00e0ng', name: '\u0110\u01a1n ' + o.code + (label ? ' \u00b7 ' + label : ''), unit: '\u0111\u01a1n',
      qty: 1, price: o.total, amount: o.total, use_date: today(), note: items.filter(nhBilled).map(i => i.qty + ' ' + i.name).join(', ').slice(0, 200), created_by: req.user.username, created_at: nowStr() });
    bk.updated_at = nowStr(); update('bookings', bk);
    o.booking_id = bk.id; o.usage_id = u.id; o.status = 'ghi-phong';
  } else o.status = 'da-tt';
  o.method = method; o.paid_at = nowStr(); o.paid_by = req.user.username;
  if (b.guestName !== undefined) o.guest_name = String(b.guestName || '').slice(0, 60);
  update('orders', o);
  nhLog(o, req.user.username, 'thanh-toan', NH_METHOD[method] + ' ' + money(o.total) + (method === 'ghi-phong' ? ' \u00b7 ' + (all('bookings').find(x => x.id === o.booking_id) || {}).code : ''));
  log(req.user.username, 'nh-thanh-toan', { code: o.code, method, total: o.total });
  return { order: shapeOrder(o) };
});
route('POST', '/api/nh/orders/:id/cancel', RES, req => {
  const o = nhOpen(intId(req.params)), why = String((req.body || {}).reason || '').trim();
  if (!why) throw new HttpError(400, 'Nh\u1eadp l\u00fd do h\u1ee7y \u0111\u01a1n');
  if (nhItems(o.id).some(i => i.status === 'xong') && req.user.role !== 'admin') throw new HttpError(403, '\u0110\u01a1n c\u00f3 m\u00f3n b\u1ebfp \u0111\u00e3 l\u00e0m xong, ch\u1ec9 qu\u1ea3n l\u00fd m\u1edbi h\u1ee7y \u0111\u01b0\u1ee3c');
  o.status = 'huy'; o.note = ('H\u1ee7y: ' + why + '. ' + (o.note || '')).slice(0, 200); update('orders', o);
  nhLog(o, req.user.username, 'huy-don', why);
  log(req.user.username, 'nh-huy-don', { code: o.code, total: o.total, reason: why });
  return { order: shapeOrder(o) };
});
route('POST', '/api/nh/orders/:id/reopen', ADMIN, req => {
  const o = nhFind(intId(req.params));
  if (o.status !== 'da-tt' && o.status !== 'ghi-phong') throw new HttpError(400, 'Ch\u1ec9 m\u1edf l\u1ea1i \u0111\u01a1n \u0111\u00e3 thanh to\u00e1n');
  if (nhAllTables(o).some(id => nhTableOrder(id, o.id))) throw new HttpError(400, 'B\u00e0n c\u1ee7a \u0111\u01a1n n\u00e0y \u0111ang c\u00f3 \u0111\u01a1n kh\u00e1c');
  if (o.status === 'ghi-phong' && o.usage_id) {
    const bk = all('bookings').find(x => x.id === o.booking_id);
    if (bk && bk.status === 'checkedout') throw new HttpError(400, 'Kh\u00e1ch \u0111\u00e3 tr\u1ea3 ph\u00f2ng, kh\u00f4ng g\u1ee1 kh\u1ecfi h\u00f3a \u0111\u01a1n ph\u00f2ng \u0111\u01b0\u1ee3c');
    removeWhere('usages', x => x.id === o.usage_id);
    if (bk) { bk.updated_at = nowStr(); update('bookings', bk); }
  }
  const was = NH_METHOD[o.method] || o.method;
  o.status = 'mo'; o.method = ''; o.paid_at = ''; o.paid_by = ''; o.usage_id = 0; update('orders', o);
  nhLog(o, req.user.username, 'mo-lai', 'M\u1edf l\u1ea1i \u0111\u01a1n \u0111\u00e3 thanh to\u00e1n (' + was + ')');
  return { order: shapeOrder(o) };
});
route('GET', '/api/nh/orders', RES, req => {
  const q = req.query, to = isDate(q.to) ? q.to : today(), from = isDate(q.from) ? q.from : to, s = String(q.q || '').trim().toLowerCase();
  const tb = indexOf('res_tables', 'id');
  const list = all('orders').filter(o => (!q.pid || o.property_id === q.pid) && String(o.created_at).slice(0, 10) >= from && String(o.created_at).slice(0, 10) <= to && (!q.status || o.status === q.status)
    && (!s || String(o.code).toLowerCase().indexOf(s) >= 0 || String(o.guest_name || '').toLowerCase().indexOf(s) >= 0 || String((tb[o.table_id] || {}).name || '').toLowerCase().indexOf(s) >= 0 || String(o.room_id || '').toLowerCase().indexOf(s) >= 0));
  return { orders: list.sort((a, c) => c.id - a.id).slice(0, 400).map(o => shapeOrder(o)) };
});
route('GET', '/api/nh/orders/:id', RES, req => ({ order: shapeOrder(nhFind(intId(req.params))) }));
route('GET', '/api/nh/orders/:id/history', RES, req => {
  const id = intId(req.params);
  return { history: all('order_logs').filter(l => l.order_id === id).map(l => ({ at: l.at, by: l.username, action: l.action, detail: l.detail })) };
});
route('GET', '/api/nh/history', ADMIN, req => {
  const q = req.query;
  const pids = {}; all('orders').forEach(o => { pids[o.id] = o.property_id; });
  return { history: all('order_logs').filter(l => !q.pid || pids[l.order_id] === q.pid).slice(-400).reverse().map(l => ({ at: l.at, by: l.username, action: l.action, detail: l.detail, code: l.code, orderId: l.order_id })) };
});
/* M\u00e0n h\u00ecnh b\u1ebfp: m\u00f3n \u0111ang ch\u1edd l\u00e0m v\u00e0 m\u00f3n v\u1eeba xong */
route('GET', '/api/nh/kitchen', KIT, req => {
  const pid = req.query.pid, st = req.query.station || '';
  const ords = {}; all('orders').forEach(o => { if (o.status === 'mo' && (!pid || o.property_id === pid)) ords[o.id] = o; });
  const since = Utilities.formatDate(new Date(Date.now() - 20 * 60000), TZ, 'yyyy-MM-dd HH:mm:ss');
  const items = all('order_items').filter(i => ords[i.order_id] && (!st || (i.station || 'bep') === st) && (i.status === 'moi' || (i.status === 'xong' && String(i.done_at) >= since)));
  const tb = indexOf('res_tables', 'id'), rm = indexOf('rooms', 'id');
  const tickets = {};
  items.forEach(i => {
    const k = i.order_id + '-' + (i.round || 1), o = ords[i.order_id];
    if (!tickets[k]) tickets[k] = { key: k, orderId: o.id, code: o.code, round: i.round || 1, kind: o.kind, place: o.table_id ? nhTableName(o) : o.room_id ? 'Ph\u00f2ng ' + ((rm[o.room_id] || {}).name || o.room_id) : 'Mang v\u1ec1', at: i.created_at, by: i.created_by, items: [] };
    tickets[k].items.push(shapeItem(i));
  });
  return { tickets: Object.keys(tickets).map(k => tickets[k]).sort((a, c) => (a.at < c.at ? -1 : 1)), now: nowStr() };
});
route('POST', '/api/nh/kitchen/done', KIT, req => {
  const b = req.body || {}, ids = (b.ids || []).map(Number), undo = !!b.undo;
  const items = all('order_items').filter(i => ids.indexOf(i.id) >= 0 && (undo ? i.status === 'xong' : i.status === 'moi'));
  items.forEach(i => { i.status = undo ? 'moi' : 'xong'; i.done_at = undo ? '' : nowStr(); update('order_items', i); });
  const by = {}; items.forEach(i => { (by[i.order_id] = by[i.order_id] || []).push(i.qty + ' ' + i.name); });
  Object.keys(by).forEach(oid => { const o = all('orders').find(x => x.id === +oid); if (o) nhLog(o, req.user.username, undo ? 'bep-lam-lai' : 'bep-xong', by[oid].join(', ')); });
  return { ok: true, n: items.length };
});
route('GET', '/api/nh/report', RES, req => {
  const q = req.query, to = isDate(q.to) ? q.to : today(), from = isDate(q.from) ? q.from : addDays(to, -6);
  const day = o => String(o.paid_at || o.created_at).slice(0, 10);
  const inR = o => (!q.pid || o.property_id === q.pid) && day(o) >= from && day(o) <= to;
  const paid = all('orders').filter(o => (o.status === 'da-tt' || o.status === 'ghi-phong') && inR(o));
  const ids = {}; paid.forEach(o => { ids[o.id] = 1; });
  const byDay = {}, byMethod = {}, byKind = {}, items = {}, byHour = Array(24).fill(0);
  let disc = 0, vat = 0, sur = 0, guests = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) byDay[d] = { revenue: 0, orders: 0 };
  paid.forEach(o => {
    const d = day(o); if (byDay[d]) { byDay[d].revenue += o.total; byDay[d].orders++; }
    byMethod[o.method] = (byMethod[o.method] || 0) + o.total; byKind[o.kind] = (byKind[o.kind] || 0) + o.total;
    byHour[parseInt(String(o.created_at).slice(11, 13), 10) || 0] += o.total;
    disc += +o.discount || 0; vat += +o.vat || 0; sur += +o.surcharge || 0; guests += +o.guests || 0;
  });
  let voided = 0, voidN = 0;
  all('order_items').forEach(i => {
    if (!ids[i.order_id]) return;
    if (i.status === 'huy') { voided += i.amount; voidN++; return; }
    if (i.status === 'cho') return;
    const k = i.name; if (!items[k]) items[k] = { name: k, qty: 0, amount: 0 }; items[k].qty += i.qty; items[k].amount += i.amount;
  });
  const cancelled = all('orders').filter(o => o.status === 'huy' && inR(o));
  const revenue = paid.reduce((s, o) => s + o.total, 0);
  return { from, to, revenue, orders: paid.length, avg: paid.length ? Math.round(revenue / paid.length) : 0, guests, discount: disc, vat, surcharge: sur, voided, voidN,
    cancelled: cancelled.length, cancelledValue: cancelled.reduce((s, o) => s + (o.total || 0), 0),
    byDay: Object.keys(byDay).map(d => Object.assign({ date: d }, byDay[d])), byMethod, byKind, byHour,
    top: Object.keys(items).map(k => items[k]).sort((a, c) => c.amount - a.amount).slice(0, 15),
    list: paid.sort((a, c) => (a.paid_at < c.paid_at ? 1 : -1)).slice(0, 500).map(o => shapeOrder(o, false)) };
});
/* Link QR g\u1ecdi m\u00f3n cho t\u1eebng b\u00e0n / ph\u00f2ng (qu\u1ea3n l\u00fd in ra d\u00e1n t\u1ea1i b\u00e0n, trong ph\u00f2ng) */
/* File goimon.html \u0111\u1ec3 \u0111\u01b0a l\u00ean GitHub Pages: trang kh\u00e1ch g\u1ecdi m\u00f3n ch\u1ea1y ngo\u00e0i Apps Script, g\u1ecdi d\u1eef li\u1ec7u qua ?api=menu / ?api=order */
route('GET', '/api/nh/menu-page', ADMIN, req => {
  const biz = getSetting('business');
  let h;
  try { h = HtmlService.createHtmlOutputFromFile('Menu').getContent(); }
  catch (x) { throw new HttpError(400, 'Apps Script kh\u00f4ng c\u00f2n file Menu. Trang g\u1ecdi m\u00f3n \u0111\u00e3 c\u00f3 s\u1eb5n tr\u00ean GitHub: ' + GITHUB_PAGES + 'goimon.html'); }
  h = h.replace("const STATIC_APP = '';", 'const STATIC_APP = ' + JSON.stringify(appUrl()) + ';').replace("<?!= JSON.stringify(appVer || '') ?>", JSON.stringify(APP_VERSION)).replace('<?!= JSON.stringify(params) ?>', 'null')
    .replace('<base target="_top">', '')
    .replace('<meta charset="utf-8">', '<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"><title>G\u1ecdi m\u00f3n \u00b7 ' + hx(biz.name || '') + '</title><meta name="theme-color" content="#0b6e75"><link rel="icon" type="image/png" href="./icon/homestay-192.png"><link rel="apple-touch-icon" href="./icon/homestay-180.png">');
  if (h.indexOf('<?') >= 0 || h.indexOf('STATIC_APP = ""') >= 0) throw new HttpError(500, 'Kh\u00f4ng t\u1ea1o \u0111\u01b0\u1ee3c file, ki\u1ec3m tra l\u1ea1i file Menu');
  return { html: h, appUrl: appUrl(), version: APP_VERSION };
});
route('GET', '/api/nh/qr-links', ADMIN, req => {
  const pid = req.query.pid; nhProp(pid);
  const mp = nhConfig().menuPage, base = (mp ? mp + '?' : appUrl() + '?trang=goi-mon&') + 'cs=' + encodeURIComponent(pid);
  const svg = (k, x) => { if (req.query.svg === k) x.svg = qrToSVG(x.url, { border: 2 }); return x; };
  return { tables: nhTables(pid).filter(t => t.active).map(t => svg('tables', { id: t.id, name: t.name, area: t.area, url: base + '&ban=' + t.id + '&t=' + nhLinkTok('t', t.id) })),
    rooms: all('rooms').filter(r => r.property_id === pid && Number(r.active) !== 0).sort((a, c) => String(a.id) < String(c.id) ? -1 : 1).map(r => svg('rooms', { id: r.id, name: r.name, url: base + '&phong=' + encodeURIComponent(r.id) + '&t=' + nhLinkTok('r', r.id) })) };
});
/* M\u00e3 QR \u0111\u01a1n h\u00e0ng: link xem bi\u00ean lai \u0111i\u1ec7n t\u1eed c\u1ee7a \u0111\u01a1n (kh\u00e1ch qu\u00e9t \u0111\u1ec3 xem l\u1ea1i, nh\u00e2n vi\u00ean qu\u00e9t \u0111\u1ec3 \u0111\u1ed1i chi\u1ebfu) */
const nhOrderTok = code => publicToken('nh:o:' + code).slice(0, 6);
/* Link ng\u1eafn \u0111\u1ec3 m\u00e3 QR th\u01b0a, d\u1ec5 qu\u00e9t khi in m\u00e1y in nhi\u1ec7t */
const nhOrderLink = o => appUrl() + '?nh=' + o.id + '.' + nhOrderTok(o.code);
route('GET', '/api/nh/orders/:id/qr', RES, req => { const o = nhFind(intId(req.params)), link = nhOrderLink(o); return { link, svg: qrToSVG(link, { border: 4 }) }; });
const NH_FONT_OK = ['Be Vietnam Pro', 'Roboto', 'Noto Serif', 'Lora', 'Roboto Mono', 'Arial'];
function nhReceiptPage(o) {
  const c = nhConfig(), biz = getSetting('business'), so = shapeOrder(o), logo = companyLogo(), font = NH_FONT_OK.indexOf(c.font) >= 0 ? c.font : 'Be Vietnam Pro';
  const n = v => Math.round(+v || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const place = so.kind === 'ban' ? [so.tableName].concat(so.joinNames || []).join(' + ') : so.kind === 'phong' ? 'Ph\u00f2ng ' + (so.roomName || so.roomId) : 'Mang v\u1ec1';
  const items = so.items.filter(i => i.status !== 'huy' && i.status !== 'cho');
  const st = { mo: 'PHI\u1ebeU T\u1ea0M T\u00cdNH', 'da-tt': 'BI\u00caN LAI THANH TO\u00c1N', 'ghi-phong': 'BI\u00caN LAI THANH TO\u00c1N', huy: '\u0110\u01a0N \u0110\u00c3 H\u1ee6Y', gop: '\u0110\u01a0N \u0110\u00c3 G\u1ed8P' }[so.status] || 'BI\u00caN LAI';
  const kv = (a, b, cls) => '<div class="kv ' + (cls || '') + '"><span>' + a + '</span><b>' + b + '</b></div>';
  const fontLink = font === 'Arial' ? '' : '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=' + font.replace(/ /g, '+') + ':wght@400;700;800&display=swap">';
  return '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8">' + fontLink + '<style>body{margin:0;background:#eef2f5;font-family:\'' + font + '\',Arial,sans-serif;color:#111}'
    + '.bar{position:sticky;top:0;background:#0b6e75;padding:10px;text-align:center}.bar button{font:inherit;font-weight:700;border:0;border-radius:8px;padding:8px 16px;background:#fff;color:#0b6e75;cursor:pointer}'
    + '.r{background:#fff;max-width:340px;margin:16px auto;padding:18px 16px;font-size:13px;line-height:1.5;box-shadow:0 8px 30px rgba(0,0,0,.12);border-radius:8px}.c{text-align:center}.lg img{max-width:150px;max-height:80px;object-fit:contain;display:block;margin:0 auto 6px}'
    + '.big{font-size:16px}.t{font-weight:800;font-size:15px;margin:8px 0;border-top:1px dashed #000;border-bottom:1px dashed #000;padding:5px 0}.kv{display:flex;justify-content:space-between;gap:8px}.kv span{font-weight:400}'
    + 'table{width:100%;border-collapse:collapse;margin:8px 0}th{text-align:left;font-size:11.5px;border-bottom:1px dashed #000;padding:3px 0}td{padding:3px 0;vertical-align:top}.n{text-align:right;white-space:nowrap;padding-left:6px}'
    + '.qr{border-top:1px dashed #000;margin-top:8px;padding-top:6px}.qr svg{width:48mm;height:48mm;display:block;margin:6px auto}.tot{font-size:16px;border-top:1px dashed #000;margin-top:6px;padding-top:6px}.ft{margin-top:10px;border-top:1px dashed #000;padding-top:8px;font-style:italic}'
    + '@media print{.bar{display:none}body{background:#fff}.r{box-shadow:none;margin:0 auto}@page{size:80mm auto;margin:3mm}}</style></head><body>'
    + '<div class="bar"><button onclick="window.print()">In / L\u01b0u PDF</button></div><div class="r">'
    + (logo ? '<div class="c lg"><img src="' + hx(logo + (logo.indexOf('googleusercontent.com/d/') > 0 ? '=w300' : '')) + '" alt=""></div>' : '')
    + '<div class="c"><b class="big">' + hx(c.props[o.property_id] ? c.props[o.property_id].name : '') + '</b><div>' + hx(biz.name || '') + '</div>' + (biz.address ? '<div>' + hx(biz.address) + '</div>' : '') + (biz.phone ? '<div>\u0110T: ' + hx(biz.phone) + '</div>' : '') + '</div>'
    + '<div class="c t">' + st + '</div>' + kv('S\u1ed1: <b>' + hx(so.code) + '</b>', hx(place)) + kv('V\u00e0o: ' + hx(String(so.createdAt).slice(8, 10) + '/' + String(so.createdAt).slice(5, 7) + '/' + String(so.createdAt).slice(0, 4) + ' ' + String(so.createdAt).slice(11, 16)), so.paidAt ? 'Ra: ' + hx(String(so.paidAt).slice(11, 16)) : '')
    + (so.guestName ? '<div>Kh\u00e1ch: ' + hx(so.guestName) + '</div>' : '') + (so.paidBy ? '<div>Thu ng\u00e2n: ' + hx(((all('users').find(u => u.username === so.paidBy) || {}).name) || so.paidBy) + '</div>' : '')
    + '<table><thead><tr><th>M\u00f3n</th><th class="n">SL</th><th class="n">\u0110.gi\u00e1</th><th class="n">T.ti\u1ec1n</th></tr></thead><tbody>' + items.map(i => '<tr><td>' + hx(i.name) + (i.discPct ? ' <i>(-' + i.discPct + '%)</i>' : '') + '</td><td class="n">' + i.qty + '</td><td class="n">' + n(i.price) + '</td><td class="n">' + n(i.amount) + '</td></tr>').join('') + '</tbody></table>'
    + kv('Ti\u1ec1n m\u00f3n', n(so.sub)) + (so.discount ? kv('Gi\u1ea3m gi\u00e1' + (so.discountPct ? ' ' + so.discountPct + '%' : ''), '-' + n(so.discount)) : '') + (so.surcharge ? kv(hx(so.surchargeNote || 'Ph\u1ee5 thu'), n(so.surcharge)) : '') + (so.vat ? kv('VAT ' + so.vatPct + '%', n(so.vat)) : '')
    + kv('<b>T\u1ed4NG C\u1ed8NG</b>', money(so.total), 'tot') + (so.method ? kv('Thanh to\u00e1n', hx(NH_METHOD[so.method] || so.method) + (so.method === 'ghi-phong' && so.bookingCode ? ' ' + hx(so.bookingCode) : '')) : '')
    + (function () { const bank = getSetting('bank'); if (!bank.bin || !bank.acc || !(so.total > 0)) return ''; let svg = ''; try { svg = qrSvg(so.total, so.code); } catch (e) { return ''; }
        return '<div class="c qr"><b>M\u00e3 QR thanh to\u00e1n \u0111\u01a1n ' + hx(so.code) + '</b>' + svg + '<div>Qu\u00e9t b\u1eb1ng \u1ee9ng d\u1ee5ng ng\u00e2n h\u00e0ng: s\u1ed1 ti\u1ec1n <b>' + money(so.total) + '</b> v\u00e0 m\u00e3 \u0111\u01a1n \u0111i\u1ec1n s\u1eb5n<br>' + hx(bank.acc) + ' \u00b7 ' + hx(bank.name || '') + '</div></div>'; })()
    + (c.wifi ? '<div class="c">Wifi: ' + hx(c.wifi) + '</div>' : '') + '<div class="c ft">' + hx(c.footer || 'C\u1ea3m \u01a1n qu\u00fd kh\u00e1ch!') + '</div></div></body></html>';
}
route('GET', '/api/nh/qr.svg', RES, req => ({ svg: qrToSVG(String(req.query.text || '').slice(0, 600), { border: 2 }) }));
route('GET', '/api/nh/payqr.svg', RES, req => ({ svg: qrSvg(Math.max(0, Math.round(+req.query.amount || 0)), req.query.info || '') }));

/* ---------- Kh\u00e1ch t\u1ef1 g\u1ecdi m\u00f3n qua QR ---------- */
function nhPlace(q) {
  const pid = String(q.pid || q.cs || ''), c = nhConfig();
  if (c.qrOrder === false) throw new HttpError(403, 'Nh\u00e0 h\u00e0ng \u0111ang t\u1eaft g\u1ecdi m\u00f3n qua QR, vui l\u00f2ng g\u1ecdi nh\u00e2n vi\u00ean');
  const p = nhProp(pid);
  if (q.ban) {
    const t = all('res_tables').find(x => x.id === +q.ban && x.property_id === pid && Number(x.active) !== 0);
    if (!t || q.t !== nhLinkTok('t', t.id)) throw new HttpError(403, 'M\u00e3 QR kh\u00f4ng h\u1ee3p l\u1ec7, vui l\u00f2ng g\u1ecdi nh\u00e2n vi\u00ean');
    return { p, kind: 'ban', table: t, label: t.name, open: nhTableOrder(t.id) };
  }
  const r = all('rooms').find(x => x.id === String(q.phong || '') && x.property_id === pid);
  if (!r || q.t !== nhLinkTok('r', r.id)) throw new HttpError(403, 'M\u00e3 QR kh\u00f4ng h\u1ee3p l\u1ec7, vui l\u00f2ng g\u1ecdi l\u1ec5 t\u00e2n');
  return { p, kind: 'phong', room: r, label: 'Ph\u00f2ng ' + r.name, open: all('orders').find(o => o.status === 'mo' && o.kind === 'phong' && o.room_id === r.id) };
}
route('GET', '/api/public/menu', PUBLIC, req => {
  const pl = nhPlace(req.query), c = nhConfig(), biz = getSetting('business');
  return { ver: APP_VERSION, business: biz.name, phone: biz.phone || '', restaurant: c.props[pl.p.id].name, place: pl.label, kind: pl.kind, wifi: c.wifi || '', auto: !!c.qrAuto,
    menu: nhMenu(pl.p.id).filter(m => m.active).map(m => ({ id: m.id, group: m.group, name: m.name, price: m.price, unit: m.unit, image: m.image, desc: m.desc })),
    ordered: pl.open ? nhItems(pl.open.id).filter(i => i.status !== 'huy').map(i => ({ name: i.name, qty: i.qty, status: i.status, note: i.note || '' })) : [] };
});
route('POST', '/api/public/order', PUBLIC, req => {
  const b = req.body || {}, pl = nhPlace(b), c = nhConfig();
  throttle('qr_' + pl.kind + (pl.table ? pl.table.id : pl.room.id), 12, 600);
  const list = (b.items || []).slice(0, 30);
  let o = pl.open;
  if (!o) o = nhNewOrder({ kind: pl.kind, tableId: pl.table ? pl.table.id : 0, roomId: pl.room ? pl.room.id : '', guestName: b.name, note: '' }, 'khach-qr', pl.p.id);
  nhAddRound(o, list, 'khach-qr', c.qrAuto ? 'moi' : 'cho', 'qr');
  if (b.note) { o.note = (String(o.note || '') + ' Kh\u00e1ch: ' + String(b.note).slice(0, 120)).trim().slice(0, 200); update('orders', o); }
  return { ok: true, auto: !!c.qrAuto, ordered: nhItems(o.id).filter(i => i.status !== 'huy').map(i => ({ name: i.name, qty: i.qty, status: i.status, note: i.note || '' })) };
});

/** \u0110i\u1ec3m v\u00e0o duy nh\u1ea5t cho giao di\u1ec7n: google.script.run.rpc(token, method, path, query, body) */
function rpc(token, method, path, query, body) {
  resetCache();
  AUTO_FLUSH = false; FORCE_FRESH = false;
  let lock = null;
  try {
    const m = ROUTES.map(r => (r.method === method ? { r, m: path.match(r.re) } : null)).find(x => x && x.m);
    if (!m) throw new HttpError(404, 'Kh\u00f4ng t\u00ecm th\u1ea5y ch\u1ee9c n\u0103ng');
    const params = {};
    m.r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m.m[i + 1]); });
    const req = { token, query: query || {}, body: body || {}, params };
    if (m.r.roles !== null) { req.user = sessionUser(token); need(req.user, m.r.roles); }
    let rqKey = '';
    if (method !== 'GET') {
      lock = LockService.getScriptLock(); lock.waitLock(25000); resetCache();
      /* Ch\u1ed1ng l\u01b0u l\u1eb7p: c\u00f9ng m\u00e3 y\u00eau c\u1ea7u g\u1eedi l\u1ea1i (m\u1ea1ng ch\u1eadp ch\u1eddn, b\u1ea5m 2 l\u1ea7n) th\u00ec tr\u1ea3 l\u1ea1i k\u1ebft qu\u1ea3 c\u0169, kh\u00f4ng ghi th\u00eam */
      if (req.body && req.body.reqId && /^[a-z0-9]{8,40}$/i.test(String(req.body.reqId))) {
        rqKey = 'rq_' + String(req.body.reqId);
        const prev = CacheService.getScriptCache().get(rqKey);
        if (prev) return prev;
      }
    }
    let data;
    for (let attempt = 0; ; attempt++) {
      try {
        if (method !== 'GET') { try { releaseExpiredHolds(); } catch (x) { if (x instanceof StaleError) throw x; } }
        data = m.r.fn(req);
        flushAll();
        break;
      } catch (x) {
        if (!(x instanceof StaleError) || attempt) throw x;
        /* C\u00f3 ng\u01b0\u1eddi v\u1eeba s\u1eeda tay tr\u00ean Google Sheets: \u0111\u1ecdc l\u1ea1i t\u1eeb Sheets r\u1ed3i l\u00e0m l\u1ea1i */
        snapDropAll(); resetCache(); FORCE_FRESH = true;
        if (req.token) req.user = sessionUser(req.token);
      }
    }
    const out = JSON.stringify({ ok: true, data });
    if (rqKey && out.length < 90000) { try { CacheService.getScriptCache().put(rqKey, out, 900); } catch (x) {} }
    return out;
  } catch (e) {
    if (e instanceof HttpError) return JSON.stringify({ ok: false, status: e.status, error: e.message, extra: e.extra || null });
    console.error(method + ' ' + path + ': ' + (e && e.stack || e));
    const busy = /lock|timed out/i.test(String(e && e.message));
    return JSON.stringify({ ok: false, status: 500, error: busy ? 'H\u1ec7 th\u1ed1ng \u0111ang b\u1eadn, vui l\u00f2ng th\u1eed l\u1ea1i sau v\u00e0i gi\u00e2y' : 'L\u1ed7i h\u1ec7 th\u1ed1ng: ' + (e && e.message) });
  } finally {
    AUTO_FLUSH = true; FORCE_FRESH = false;
    if (lock) { try { SpreadsheetApp.flush(); } catch (e) {} lock.releaseLock(); }
  }
}

/* =====================================================================
 * 9. TRANG WEB
 * ===================================================================== */

/* Bi\u1ec3u t\u01b0\u1ee3ng trang (favicon). \u01afu ti\u00ean link trong C\u00e0i \u0111\u1eb7t, sau \u0111\u00f3 icon do h\u00e0m caiIcon t\u1ea1o tr\u00ean Google Drive. */
const ICON_MAC_DINH = 'https://www.gstatic.com/images/icons/material/system/2x/hotel_black_48dp.png';
function withIcon(out) {
  let url = '';
  try { resetCache(); url = getSetting('business').iconUrl || PropertiesService.getScriptProperties().getProperty('ICON_URL') || ''; } catch (e) {}
  try { out.setFaviconUrl(url || ICON_MAC_DINH); } catch (e) { try { out.setFaviconUrl(ICON_MAC_DINH); } catch (x) {} }
  return out;
}
/** T\u1ea1o bi\u1ec3u t\u01b0\u1ee3ng trang m\u1edbi tr\u00ean Google Drive v\u00e0 d\u00f9ng l\u00e0m favicon. Ch\u1ea1y m\u1ed9t l\u1ea7n. */
function caiIcon() {
  const blob = Utilities.newBlob(Utilities.base64Decode(ICON_PNG_B64), 'image/png', 'huong-do-icon.png');
  const it = DriveApp.getFoldersByName('H\u01b0\u1eddng \u0110\u1ed7 \u2013 T\u00e0i nguy\u00ean');
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder('H\u01b0\u1eddng \u0110\u1ed7 \u2013 T\u00e0i nguy\u00ean');
  const f = folder.createFile(blob);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { Logger.log('Kh\u00f4ng chia s\u1ebb c\u00f4ng khai \u0111\u01b0\u1ee3c file icon: ' + e.message); }
  const url = 'https://drive.google.com/uc?export=view&id=' + f.getId();
  PropertiesService.getScriptProperties().setProperty('ICON_URL', url);
  Logger.log('\u0110\u00e3 t\u1ea1o icon: ' + url + '. Nh\u1edb tri\u1ec3n khai phi\u00ean b\u1ea3n m\u1edbi.');
  return url;
}
const ICON_PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAQAElEQVR4AbxbaZhV1ZVd+zIKCAUUSDkC2hIHHIitqGBoI0RRVDRgHFABRaJxin6afGqCxgFElFHmQU2iiAZEBZVWFBAjGkCMhElAWkQGkVFG3+m19r331XuvXtH86C/Xe84+e+119nTuffWq+IxwEFfdMWMalI4f/qtG44ePbTjm2Y9Kxz67unT0sJ0coeGooaHhSI4RQ0JDjgbPDgoNORoMGxgaDhsUGgx5xkf9QU+HBhz1Bw4IDTjqP/1U0Ch56slQn6Okf79Qn6OkX9/go+8ToYSj3uOPhxKOeo8+Fko46j3yp1DvkUdD3YcfCfUe/lOo+8eHQ70/Pryz7h/6rOL46NAH+4yp91CfrnX79GlwEKXhgA0oHTv20NIJI56pHu1bj4AXQyb0MENrymPovFYIAcQ5KAmAulGmeMhkqPGugFfk+75MOe5+pRMKku6GissMnB8y1BQ+1CK/KTKhtSH0zPyYmRj2ZtYf+vuHBjTo06eukyqZijcgBONp32hV9i9nUXcxWFVKdxGYDHWqwZPgIsGZTPBkCnCBxfB8vvzGjsr5qa54UDNlCsH9i2+BDOqcmYYUxknyQ8hUJf7bvbv2L6173wPduHY3lHl30QaUPj/q3mDRuBAyh7GzCGmQxLnrjKckGJJ3iJPSiQSq5HkU7lPUfD4tWTwDFRH7iXHFY8DYX+LH97uZfJcMkkotycvGqYCHJpkQnqt97wN30lThzm/Ayy9XaTRhxHMWwpMIGT7t5DNZzlRDnJT0QERSgsHBtZJUEloThhdFXkU8ww4FpLik+AQSwU1cab/785NP+XzAPZ4ICY+xqcH5gkK5/ywOsJbMM3Xu/f0z6NKlCnKuvAaU7v7+dvq43pPiQk7FlVQyKY4kqGQuLp74B4P7PhWjDfLHeJBOmfrxeLRLOl/FUZd/f1LId5wyhrWZK/pzPOFrf8K/q/ZRx91ORvbONqDB+BHtLRMGyLk2S4qlZKTLiWQ5rk7rMAPy8UCQd5JEZXz5lX+3awv5qR77y/cvvl4X55OofCjgeLzQjDycfgnk4QiZAbXvvP8XDnLyBjQdP75mFdgL3BypU3JKG7nBiyPOingnnQaTVZJBHQ7FcIHF8Ezl77y2JP4D/Xse9B/HoZEJpbielOI4/ae8VGor/aZ8NpE1h/G4++5DSIl/DO7E3rsCMoeJpOJkUBOkZ4MGeVJRGU6BtMDmkJHFA3He1IlqITcIee+wYPJkIS8Wsa44vs/5Mc8YITB5NQOFfOIshsTyfJDwY7zcL3jJj/DAplItq72/2i2UbEAIxDN3KohIAiWNixDohHcaXDIXD0qWvIq4NtHA/SnfZaYcVzydpGRIcI/n2zIshbXFyWrBQQN5uX6cL5fZOBmSSKXui5RP3fdRKp7na3YfORY1mDD8LHagiUACUDIpWRLaRENQsQymoPm4wDhoPs5kZOJ+4YHJ0I2IHLyJp7rsKPAvPvMSMaHRGbP/WYNduLX5No6taFe6m+kJJ43+8/jUtTH1E9JmEjSeO12V1b39gbOiKiG6PCTJOBl0Jp1+pVPjHcpPJFBNnDN6ggsshmcqf+cVJ/GTjc8k1YxyPfYL8spq/og3zl6PqedsRN+Tt3Jsw9RzN2Fi6+/QpMZ+emP8JG/xUz+pZMEiMF99BJhLvsiXRyFkWmu3ijUuQupEUjqDq1DhsmtNGOLLaUU844FSXFJ8pP5SSb+Na9dGac2aOfzKf84/ffJmtG24113lTh3L9uCJU7a5D+FpPEk9EYFNFa5h8cmzeCMf1KLWbAeaqBgDMSXHpqfJSubi4pEmIp1IkKybxRTivi8HV7N0MpK1qlTF2Msvx7K77sSKe36L0Z0vR62q+rbN5slRmgf3G/XT6+7GxU12cVX8vvLI3WhVn81J+IH74+KVHPdIZ7kIxrxZMmGzCOxNk4hFNTHnBEiCZKoIGSYT4iLzcYHF8Hx+YDLyA/nTFkkCR9Spg5k9uuPKk06kFt9dTj4Z797UE0ceyt9bEp6KkFV+Ti9hcVIOME4r2edW8ePimY8QxjYvHqyPlUhn8aCMzJpEhOp5MALaDF1Mgjhzp5OiuEA2IafIlO/Bc3AFoiP/LPjPssMxm4UeX1qqKHnjxMaNMbt3L5x55JHQkxL7YxyymA7nA98pP5XZuF6ssXidvMG8GbEegtWL0uKVJHgFP3l+PITATYZyPHDN23ERqUvk8WM7YS0SEfOuP/VUvHPjDWhQq5bjxSbZZtzcEzec0QqBTVQzucDCLdWK0fOwv2+s5k0OfK5Tg3mxSOqg5G8E4GVEwNchoh5B+bEo4p60cRGkEw8qjjqo5+M0FuBuZ9KCxXe/0knt1749Bl3c0U0HMw2+7FL0v6Qj3XAz7/mbq+HNdfywrGTzK2tq4IstVbN8Llhi7okDVuFJYMZqgsjg5cUymIqnyZtBGCEpoiKevB5pc8TzDXKi7QH1+An/xnXXotcZZ8iSN3bv348bX34FN0ychN374h9juYRbzj4L027uQR81HL57fl1s3uuZuZ5Om/cYfvvpoQgHPHk1AzD+p4PRyUtKjy1pEXKi/HOKMcTFaIM3gzqjyRVFJn7scvji0YDjGzTArO7d0eboo7Ujb6zbvh3tx4zD5C++wJQvFqP96DFYt217HkdKm2ZNMeeO23BcaUOs210Fx0w9DJ0+qI/7F9bx0WlmCY6Z3AhqQhrX/LE35sfSOOfpPPGsnjwRkRfFBgQOAy9KzohxoCKeEZjFZRefQCIC2jdvjvdY/NElJY7lTvPXrkWbESOxaN06h7V/0bpvce7Q4Zj/9VrHcqdj6tfHrNtvRbtjmzs8c311PLusNoYtrYX3uQ46NLeA5bJoHqBxpYa4BKgZczbknjy8GcJAm4rmRi+auorhFgqBtOeccIq7zMFBqj697zjrLLzUtSvqVK8uT3nj5UWfo8O48di0Yyed0sT9qZ9NO3ei/cgxmLjwMxry7zo1auC1Xj1wx3ltWAy3Ml99QAZKj0tpUPFGuyRgPGHzIqULN240GHEQj2AARyQnWrJa6PImsJiKuE6ePjwYJZMX3/eRX5WfqKM6dcIj558P77Qb44l/ksKD78xAr79Nxr79Pzoo/1ooXhw/g30//oibXpqEh6a9xV7SqQjJkM/HOnXEmGu6onpUhWGZj2ykGSImBJZDT9K9SPCKde2FcDLA4o0yJDICDUqCbDoJNEkETrxzijQSAh83kykH1/7SQw7B2926QV9oSMu7d+zdi84v/BlD5n7EpLWZZu6P/VGnGgIlb/CnjvCBH8xGl3HPY8eePbTm31f99HTMuKM3SmvXZoIB5sUazJtwAJnlGUC2cYBNYAMCdHkTuFQy5gAVysCkmDnvoC0uCXtwyZP5BWZWjx5odfjhUvPGmi1b0G7UaLy/clWWL/8iBTUhcMWm0ilvKfHvAmryO0uW4rxBw/DV5u9Jyr9/evRR+Oi+u3DqEfzSxG2mzCT5FIoZ64ZiJ6+iZY9HBD478OTMBb3oZnJU83C35+Ag77LjW2DG9dej7NBDnZ476YOt7chRWL7pO/cjPrg/1483g35YvUqgiB9rx+ls+fqNaPP0YHy29htq+XdZvXp49+5fo/Npp9A/YNkTZkk8WYMRN1iCRzCAwziQ2gFEOgkwCQU1AsxCM4KfPH3w8RQemHxsEBl4oG1bTOjcGTX5S4zjBdMna7/G1l275cAt8q+F/MgfA0hFHk7XBGI8iff9zl34ZPUaxwqnmtWq4fke1+DBSzowDlgaPdNHsZMPSdHmLCPffBUZuA7cpTsJqiRiPFP053zfCy7Aveeey52V3y1KG9GNnJJDv7E/6lS9aC0PAte+Foc15q7K7/t+0Q5PXHExCzEWFcUyOXkhIOoyaQJyZKRkDLzUBAk/+fR3AfpKcFZDK3AK3/lbinyz2699zsif5F+In7yKznvn6V9NcFwT9SSe9umzIIgvBzmjWKxb/+tsnHxEEzqAl1teZKybo0lzuI7RiJ8BjKvkoIvBjTKkkslRpVORuKK+cecP7AV1qum9eMMGLPgm/mKTYi7Jd3+U0uUX2pr6T4rL4uQ5X3bysrg254wFa9ZiGT8fciDPaf3WHbDk5CPIk3GOmL+kUYI6pc+UjJHzUyDjBAWlCblNUdLCweubbdvw6uLFXMX360uW4OdjxmIPv9vHSDrTO5fyI390SI0hWJwWjouS6qlUE4iHpDmK7fu1KRmK1e7J4Xj9s38lCDBx3iJs3rGLAczLC8ljHmsW4/5TwmhPm6InQC5CIEgOg/pjxyQEg7gSkMzFb5o8BbdNfR2d//wXdHt5En7Yt8/phVPQfoIuA3A5/wgy6cZumNarJ6b3vgnTOKb3vpnrm/HWrb0wqecNuOLUlgxHMm8uYDpRGL3k3oYf9u5Ht9Evoevwv+C2F17DrRxIigb5xiG9uIwZ4BUFvbtMVEkaAUkKdSMRykRqkEvA+cCfFy7ETP58D2pWcGr+RExNA5sK+m/IvwOMv7orLvxJC7Rp3qx8HMt1Mi488ScYf/3VKOEXKzkzvqGgHxS7WGzEE53xz+V46WN+faZuyjCRWpvvj1egzXJ15/EJMID5BZopVQx1AlS4kB64lKSaNiewqHgfXxvizpcsGIGFewGUJ/CTvErER6+AU6hWiSK0PLwJ8yE3SbKQI59GBmTXE0IZSefI4lxrn+tcu2QtLqWzeaAeKUkj00+S0ouhQbhU6bKnJy9cuvjxCZMcE30unMR3LGmirzl9zg/NOV+uwuwvV0JrQtnb/KSgNNl9VLiUu5I3MsDiJUMitdZIcZBj7k+o0Z8RibIyUhEqBroCi+GdFp3iaREhe/Ii0UfKLyhOrnwQNy6CeJS59/1T3sCFw0ai49BRuO9vU3NNdGxxkpxNyVMi91KxycmLCdpdCuc6W3xWjxk+q3tMP+aD3wTT5BKZJqviDbz8nU+/FxiEgw5QwHeM9PTWX4P8XW/aFG2bNfPHOrVJ6jE/j7/jtzm2KU45Iv/3iJZHlKHNcc3Q9rjmaPMfzVDvkCJ/Disozli4qVkpXqg7Xn7ykM4mEgE7zop4gycGSi/SYSqJNJc577xM5DtOSXPe3bKsCT/te/gnvT7t+116SZ693+WdMO22Xpj+m97o17lTvu3KSzDtjpvx5h09fbTUF5w8BliqETGWyRJUDFfKXQi4dskcXUovOHmjB/Hj7wEkpievkzXw4uMugnDpaopeF9lppeAmLhyn/HffISnaVBwHpKtIrs2LkyVtToHkyYOXkccGwJ8AFadiqMXFsb7AJhiBEKikUkueeCG+ZP0GMv4999J1m7xML5qrihJElSGlmsKcjQiKSP8pAF4q0ijh77x6Eril8ndezVLTwCaBDZq4YCG2F/kDhlz+f47tu/fglXn/9NyMJwidPDVwWK7ueLGTNzJjPOKT4E+AigEvNYGC9WRIUhMyUrXg4DI9eUpq5IUYZwM+/moNjurzKH4+dAQ6jhgdTXWHIwAACU1JREFUj2cpOS4aNgodOS4aOhIXDRnho+MQYoNpT8bFg8fi4sHjcInGoPHoNGgCx3M+Lh34PC4b+AI69B+PY+95Gp+s/Ib5mVJIpMWS6WgFaRVOXkW7xXM2bxY4M3kDr7yTJ4dFxidMrzRnmyOcOnTylLl45scM5rERs/nzfdbylZjNn/Gzln+JOStWYtbyFZhNqTFnxWrMpn3OilWYs3wVPlzxVSyXr8acZasxV7rk8q/w4bI1mLt8DfE1WLB6HZiuymOCFkufVVyiV3ryIDPm6eTBsozlE6EveYVkhiRJWl2n5I2k6Gyx4h8kbrl+uM8YFGmSjJanp7gkH8+YJw/mzKwuO5FyHdQM0Fzh5IkzV6MNLlmypPsHs/GTD+xsIOXg3/lsM9ScAHWNk4SUWOoJCsmTIqMxXJyEkQCPB17GFViUvtuD21M9lqBVKw0lL2mAozk695v7N1oSXEVSS/H05OE80MLfBcAr+MkwpzRZ6koke/IskjRvkuO0G4GQ8AN1x8mL8RD/JSnFKc2DmgcV15ic5SVtTMBgxEE8ggEclt1HPcCReC7QK5x8RH8xE74v0bM86kD8TdC40AehkcgqqXEvk9bC8XihmWaRaFexWqa8VCZ4SJqTF5zpu+5Fyh0j00exkw9sgpGfDkhX8o4xeenZ5hTo8k/3lmcHd8Y8P3fGNdojA4sJ1FKppYpI9VQ6XvEzoqRObXRqcybu7XYFnryzB27/1aU4/8zTUKNadTmGKZmCZMsaNUSXC9vg/l6/xGP3XIfuXS5A69NbkG/Qf/DZynXuP6nFkbiq89n43d2dcP9dHdH1irPQ4nj+1qimMDfjHgSgooxkgXke8hxBl7F48SOdsBY8WugKaTPUBDqGTpJYjMefEXpSatWohi4XtMWfendDh9at0LTsMBzCf8Jq0fRIdD7/HDx6+w3ocM4ZLAJIk2rUsAQ3de2A3/W6Em3OOBFljUtQu1ZNtGxxNK7qdC4evPOXOOPU45yvPcYkmx1zGO665ULccHVbtDrlGNSvVwv1S2qj1alH48Zrz8Vvep+PZk0bMQ53qEjfHble7J1XrfJrAJl6FgL2gAXKcDDv/AnNjsLVHc7DQz2vwXmnnYTKLjXj0nat8Ydbr8MV7c9F9ys64KFfX4WWxzetbAuLq42rLzsHd/S8CJe0b4We17XDr2/8OQ4vq1/pnsPLSnBzjza4odvZOKd1c9TkwagWY/NcZp8QNgXwoh2XHdjKL0LhW/CKT5iN08lTh06eMhc/hb+53XpFR5zd8gTUyfkNbenqr9H/uUm456lRGD7xdWzYvJU747tR/bpod2ZLnH5i8xhI5o/mL0O/4ZPxwJMv4uXX52LXrj2JBTjqiIb42TknoMWxZVlMi3fe/Sf6PjUN/Qa8hRnvlf9dUrbjj2+Mjh1PQtcupyM9eQOL5usTuYQXn5580oRvycC32ZPXkwA2QVKPf9KMtAlVq1Shtfzexn+0eOGNdzHkxdfw1dr12MN/B1z85f/g8VET8easT7Cvwh9KgQ2btmLw+Dcw6c252LBxG3bv3od5C77EE0OnYt7CL6HQ5RHi1arVG9F/4HTMnLUU27bvxtatu/D++8sw4OkZWL2a//IU03yuVr0qCwBMrwNrsJzik6JpNyT4txEDLgQvfRbo3YZOnmBadDke8Dm/wf317Q/w6ntzMXrydDw2+q/4+PN/cXd8WxJM3wjfnvUPPDZiEp6b/B5ef3ceXpk+FyNffBtPPPsqvvp6U5KEUYLJGHb9sBevvDYPzwyfjolTPsb0/16EV6d+ipHj38eo8R9g8+YfyON58UTN4xi+37IbY8bOxdhxf8eUKYvwzltL8MZrejLEQ8KnZDMYyXWWRikNvKIl+ikwRUVSgxfNrnFBEnNTM2hI8X179+GjzxZj5icLsWjpKuz0f/pyAvkKaokEjEG3bNmBBV+sxLtzP8eHny7B0hX8Dk8cLCKCARyWFGNcg7HXb9iK+QtX44M5S/DJP1bxhNks2syMCUGrREaJNKxe+R3mf7oWH85ZhU2bdiY47QD5lPRr2TjUgQSPpkTbtn430xC2IrdY0Ecm+JcZqGXSU5ngIeEraXPnoNMkSS8SvGI9ykvenBdCLNMZ0sVzK5OU7n7FKNDl373n4uDOWI98X6wbkOCS5jVZbN9WY2fV9yIMGbKHpY5AAMCvxUYRghSwdkreUNEJnrULJ8+UzIGS9WAGy/KMngz6D77PGMgKdMQ6ADOjnRKVyUgWmPsXL4Iu87iAubRYcjbnSbfhiyd13evsatWjx1n0RoDPgopNigMv4pyZQ4KH9OSJmjsHdxkJlEoWSHRDsZNPizZnMXzahELd8dSeSCWfw0s/7QHZQUu5NMB1nhGlNOmUrM1gG6No92PgxR3A5j59tvHnYTcWlyEWn7wWKpoy0IslEnRAAp1yazZJwJRcVjfoP0hP8IgIWZyNzbJYAolMdPrWylE1M9VdRtznlkQmepZHHaA/yixf3qgDCW4AItV47dJxPbdTUeskgG39Hn/bgj2g4oRkPxjVBDoMBzx5BiHHGAaUxU4+qBm0i6OBRIdj2i/UWJwRSfVEqolAFk9P3pQ+/RzkO8/9Bl73LJ9wzQxKvxnBpU/b+z/Wlw0Yc8B3Pglqku6SLpiE67lSSbuuoObMbNEpnpWI7ZqzJ2psRoKzqUYbXCoecfdPqTxycdfFJo97zHmpjpErJlwzEDmXWDkqsGNA35tDwL0hk9H/S8N+6ImJKebOAbmLkzHoMiJgMcVOHp6cGBoMR55W4B5zf9KMxRqR1J5IJU805aUnD98HWsSjJM8A15k7pTTplHH8YJnodp58bxRc9FCAUN35TN8BDHYlH/u1KoBdoFNSPXlJwBQ0qxv0H6QTl4yIkMU5SoozyhiJ5wK9wslrX8yEF5HoWR51IPGfSot1IJbKB9Fqy9iVy57/1VAUuaIimEPbn+k7eeeg/kcyeHdDtICSTi0uwosEr1gvdvLBg5vv0QzpSt4RhpXuJylrgS7/7j0XB3fG+kG98xlbAEQ9eerNlj1/9WRUctFjJZYE3jmk/4Qdg/u1orPGgHU3s2EW7AML0SbkFqGkXTeAqRpHbDc2zahZjowZ4GUmHIm9mIxoI+7+KdU0gFhEf4C5bptgNisEDAOqdAeqN17x3LWtVky4ehz+j+t/AQAA//9ZPCxxAAAABklEQVQDACniABmlVSfUAAAAAElFTkSuQmCC';
function include(name) { return HtmlService.createHtmlOutputFromFile(name).getContent(); }
/* API c\u00f4ng khai cho website \u0111\u1eb7t \u1edf n\u01a1i kh\u00e1c (GitHub Pages): ?api=site, ?api=search&checkIn=\u2026&checkOut=\u2026&adults=\u2026&children=\u2026 */
function apiOut(p) {
  let out;
  try {
    if (p.api === 'site') out = rpc('', 'GET', '/api/public/site', {}, null);
    else if (p.api === 'search') out = rpc('', 'POST', '/api/public/search', {}, { checkIn: p.checkIn, checkOut: p.checkOut, adults: p.adults, children: p.children });
    else if (p.api === 'menu') out = rpc('', 'GET', '/api/public/menu', { pid: p.pid || p.cs, ban: p.ban, phong: p.phong, t: p.t }, null);
    else if (p.api === 'order') {
      let items = []; try { items = JSON.parse(p.items || '[]'); } catch (e) {}
      out = rpc('', 'POST', '/api/public/order', {}, { pid: p.pid || p.cs, ban: p.ban, phong: p.phong, t: p.t, items, name: p.name || '', note: p.note || '', reqId: p.reqId || '' });
    }
    else if (p.api === 'ping') out = JSON.stringify({ ok: true, data: { version: APP_VERSION, post: true } });
    else out = JSON.stringify({ ok: false, error: 'API kh\u00f4ng h\u1ee3p l\u1ec7' });
  } catch (x) { out = JSON.stringify({ ok: false, error: String(x.message || x) }); }
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
/** C\u1ed5ng API cho giao di\u1ec7n ch\u1ea1y tr\u00ean GitHub Pages (fetch POST, n\u1ed9i dung JSON d\u1ea1ng text/plain). */
function doPost(e) {
  let out;
  try {
    const q = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = rpc(String(q.token || ''), String(q.method || 'GET').toUpperCase(), String(q.path || ''), q.query || {}, q.body == null ? null : q.body);
  } catch (x) { out = JSON.stringify({ ok: false, status: 400, error: String((x && x.message) || x) }); }
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.api) return apiOut(p);
  if (p.bienlai) {
    resetCache();
    const code = String(p.bienlai), bk = all('bookings').find(x => x.code === code);
    const nv = p.nv ? String(p.nv) : '';
    if (!bk || p.t !== publicToken('rc:' + code + (nv ? ':' + nv : ''))) return HtmlService.createHtmlOutput('<p style="font-family:sans-serif;padding:24px">Link bi\u00ean lai kh\u00f4ng h\u1ee3p l\u1ec7 ho\u1eb7c \u0111\u00e3 h\u1ebft h\u1ea1n.</p>').setTitle('Bi\u00ean lai');
    const page = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&family=IBM+Plex+Mono:wght@600&display=swap">'
      + '<style>body{margin:0;background:#eef2f5}.bar{position:sticky;top:0;background:#0b6e75;color:#fff;padding:10px 16px;display:flex;gap:10px;justify-content:center;font-family:system-ui,sans-serif}.bar button{font:inherit;font-weight:700;border:0;border-radius:8px;padding:8px 16px;background:#fff;color:#0b6e75;cursor:pointer}.wrap{padding:16px}.wrap .rcpt{box-shadow:0 8px 30px rgba(0,0,0,.12);border-radius:12px}'
      + '@media print{.bar{display:none}body{background:#fff}.wrap{padding:0}.wrap .rcpt{box-shadow:none;border-radius:0}@page{size:' + (getSetting('receipt').paper === '80mm' ? '80mm auto;margin:3mm' : getSetting('receipt').paper === 'a4' ? 'A4;margin:12mm' : 'A5;margin:8mm') + '}}</style></head><body>'
      + '<div class="bar"><button onclick="window.print()">In / L\u01b0u PDF</button></div><div class="wrap">' + receiptHtml(bk.id, nv ? (all('users').find(x => x.username === nv) || { username: nv }) : null) + '</div></body></html>';
    return HtmlService.createHtmlOutput(page).setTitle('Bi\u00ean lai ' + code).addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  if (p.nh || p.donnh) {
    resetCache();
    const raw = String(p.nh || p.donnh || '').trim(), m = raw.match(/^(\d+)[.]([\w-]+)/);
    const list = all('orders');
    const o = m ? list.find(x => Number(x.id) === +m[1]) : list.find(x => String(x.code) === raw);
    const tokOk = o && (m ? m[2].toLowerCase() === nhOrderTok(o.code).toLowerCase() : String(p.t || '') === publicToken('nh:o:' + o.code));
    if (!tokOk) {
      const why = !o ? 'Kh\u00f4ng t\u00ecm th\u1ea5y \u0111\u01a1n ' + (m ? 's\u1ed1 ' + m[1] : raw) + ' trong h\u1ec7 th\u1ed1ng.' : 'M\u00e3 ki\u1ec3m tra c\u1ee7a \u0111\u01a1n ' + o.code + ' kh\u00f4ng kh\u1edbp.';
      return HtmlService.createHtmlOutput('<div style="font-family:sans-serif;padding:24px;line-height:1.6"><b>M\u00e3 QR \u0111\u01a1n h\u00e0ng kh\u00f4ng h\u1ee3p l\u1ec7.</b><br>' + hx(why) + '<br><small style="color:#777">M\u00e3 nh\u1eadn \u0111\u01b0\u1ee3c: ' + hx(raw) + (p.k ? ' \u00b7 ' + hx(p.k) : '') + (p.t ? ' \u00b7 ' + hx(p.t) : '') + '</small></div>').setTitle('Bi\u00ean lai').addMetaTag('viewport', 'width=device-width, initial-scale=1');
    }
    return HtmlService.createHtmlOutput(nhReceiptPage(o)).setTitle('Bi\u00ean lai ' + o.code).addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  if (p.ical) {
    resetCache();
    if (p.token !== icalToken()) return ContentService.createTextOutput('Sai m\u00e3 truy c\u1eadp');
    const m = String(p.ical).match(/^(unit|room)-(.+)$/);
    if (!m) return ContentService.createTextOutput('Kh\u00f4ng t\u00ecm th\u1ea5y');
    return ContentService.createTextOutput(buildICS(m[1] + ':' + m[2])).setMimeType(ContentService.MimeType.ICAL);
  }
  let w = WEB_DEFAULT, bizName = 'H\u01b0\u1eddng \u0110\u1ed7';
  try { resetCache(); w = webSettings(); bizName = getSetting('business').name || bizName; } catch (x) {}
  const siteOn = w.enabled !== false;
  let page = p.trang === 'dat-phong' ? 'Khach' : p.trang === 'web' ? 'Web' : p.trang === 'goi-mon' ? 'Menu' : 'App';
  if (page === 'Web' && !siteOn) page = 'App';
  let t;
  try { t = HtmlService.createTemplateFromFile(page); }
  catch (x) {
    /* Kh\u00f4ng c\u00f3 file HTML trong Apps Script: giao di\u1ec7n ch\u1ea1y tr\u00ean GitHub Pages */
    const qs = Object.keys(p).filter(k => k !== 'trang').map(k => encodeURIComponent(k) + '=' + encodeURIComponent(p[k])).join('&');
    const file = page === 'Khach' ? 'dat-phong.html' : page === 'Menu' ? 'goimon.html' : '';
    const dest = page === 'Web' && w.siteUrl ? w.siteUrl : GITHUB_PAGES + file + (qs ? '?' + qs : '');
    return HtmlService.createHtmlOutput('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="font-family:system-ui,sans-serif;display:flex;min-height:90vh;align-items:center;justify-content:center;background:#f3f6fc">'
      + '<div style="text-align:center;padding:24px"><p style="color:#36415a">Ph\u1ea7n m\u1ec1m \u0111\u00e3 chuy\u1ec3n sang \u0111\u1ecba ch\u1ec9 m\u1edbi.</p><a href="' + hx(dest) + '" target="_top" style="display:inline-block;padding:12px 22px;border-radius:12px;background:#0b4fb3;color:#fff;font-weight:700;text-decoration:none">M\u1edf trang</a></div>'
      + '<script>try{window.top.location.replace(' + JSON.stringify(dest) + ')}catch(e){}</script></body></html>')
      .setTitle(bizName).addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  t.baseUrl = appUrl();
  t.appVer = APP_VERSION;
  /* Tham s\u1ed1 t\u1eeb website sang trang \u0111\u1eb7t ph\u00f2ng: c\u01a1 s\u1edf, ng\u00e0y, s\u1ed1 kh\u00e1ch */
  const sv = (v, re) => (v && re.test(String(v)) ? String(v) : '');
  t.params = { p: sv(p.p || p.co_so, /^[\w-]{1,30}$/), ci: sv(p.ci, /^\d{4}-\d{2}-\d{2}$/), co: sv(p.co, /^\d{4}-\d{2}-\d{2}$/), ad: sv(p.ad, /^\d{1,2}$/), ch: sv(p.ch, /^\d{1,2}$/), m: sv(p.m, /^(whole|room)$/), q: sv(p.q, /^\d{1,2}$/), v: sv(p.v, /^[a-z-]{2,20}$/), cs: sv(p.cs, /^[\w-]{1,30}$/), ban: sv(p.ban, /^\d{1,6}$/), phong: sv(p.phong, /^[\w-]{1,30}$/), t: sv(p.t, /^[\w-]{8,40}$/) };
  const out = t.evaluate()
    .setTitle(page === 'Menu' ? 'G\u1ecdi m\u00f3n \u00b7 ' + bizName : page === 'Khach' ? '\u0110\u1eb7t ph\u00f2ng \u00b7 ' + bizName : page === 'Web' ? (w.title || bizName) + (w.tagline ? ' \u00b7 ' + w.tagline : '') : bizName + ' \u00b7 Qu\u1ea3n l\u00fd l\u01b0u tr\u00fa')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  return withIcon(out);
}

/* =====================================================================
 * 10. C\u00c0I \u0110\u1eb6T L\u1ea6N \u0110\u1ea6U & TI\u1ec6N \u00cdCH CHO CH\u1ee6
 * ===================================================================== */
/** Ch\u1ea1y M\u1ed8T L\u1ea6N sau khi d\u00e1n code: t\u1ea1o c\u00e1c trang t\u00ednh, d\u1eef li\u1ec7u ph\u00f2ng, t\u00e0i kho\u1ea3n admin, l\u1ecbch t\u1ef1 \u0111\u1ed9ng. */
function caiDatLanDau() {
  resetCache();
  const s = ss();
  s.setSpreadsheetTimeZone(TZ);
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', s.getId());
  Object.keys(SCHEMA).forEach(sheetOf);
  if (!all('properties').length) {
    const P = [], U = [], R = [];
    KHOI_TAO.forEach((p, pi) => {
      P.push({ id: p.id, name: p.name, kind: p.kind, description: p.description, address: p.address, color: p.color, sort: pi, active: 1, online: 1 });
      p.units.forEach((u, ui) => {
        U.push({ id: u.id, property_id: p.id, name: u.name, price_whole: u.priceWhole || 0, sort: ui });
        u.rooms.forEach((r, ri) => R.push({ id: r.id, unit_id: u.id, property_id: p.id, name: r.name, price: r.price || 0, hk_status: 'clean', active: 1, sort: ri }));
      });
    });
    insertMany('properties', P); insertMany('units', U); insertMany('rooms', R);
  }
  if (!all('users').length) insert('users', { id: 1, username: 'admin', name: 'Qu\u1ea3n l\u00fd', role: 'admin', pass_hash: hashPassword('admin123'), active: 1, created_at: nowStr() });
  Object.keys(DEFAULT_SETTINGS).forEach(k => { if (!all('settings').some(x => x.key === k)) setSetting(k, DEFAULT_SETTINGS[k]); });
  const sh1 = s.getSheetByName('Sheet1') || s.getSheetByName('Trang t\u00ednh1');
  if (sh1 && s.getSheets().length > 1 && sh1.getLastRow() === 0) s.deleteSheet(sh1);
  caiLichTuDong(15);
  try { caiTangToc(); } catch (e) { Logger.log(e.message); }
  icalToken();
  try { if (!PropertiesService.getScriptProperties().getProperty('ICON_URL')) caiIcon(); } catch (e) { Logger.log(e.message); }
  Logger.log('Xong! B\u00e2y gi\u1edd v\u00e0o Tri\u1ec3n khai \u2192 T\u00f9y ch\u1ecdn tri\u1ec3n khai m\u1edbi \u2192 \u1ee8ng d\u1ee5ng web. \u0110\u0103ng nh\u1eadp: admin / admin123 r\u1ed3i \u0111\u1ed5i m\u1eadt kh\u1ea9u.');
}
/** \u0110\u1ed5i t\u1ea7n su\u1ea5t \u0111\u1ed3ng b\u1ed9 OTA: ch\u1ea1y caiLichTuDong(5|10|15|30). D\u00f9ng 0 \u0111\u1ec3 t\u1eaft. */
/** Ch\u1ea1y m\u1ed9t l\u1ea7n sau khi c\u1eadp nh\u1eadt b\u1ea3n t\u0103ng t\u1ed1c: khi c\u00f3 ng\u01b0\u1eddi th\u00eam/x\u00f3a d\u00f2ng, s\u1eafp x\u1ebfp tr\u1ef1c ti\u1ebfp tr\u00ean Google Sheets,
 *  ph\u1ea7n m\u1ec1m s\u1ebd bi\u1ebft \u0111\u1ec3 \u0111\u1ecdc l\u1ea1i d\u1eef li\u1ec7u m\u1edbi. (S\u1eeda \u00f4 th\u00f4ng th\u01b0\u1eddng \u0111\u00e3 \u0111\u01b0\u1ee3c theo d\u00f5i t\u1ef1 \u0111\u1ed9ng qua onEdit.) */
function caiTangToc() {
  ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'khiSheetThayDoi') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('khiSheetThayDoi').forSpreadsheet(ss()).onChange().create();
  snapDropAll();
  Logger.log('\u0110\u00e3 b\u1eadt t\u0103ng t\u1ed1c. D\u1eef li\u1ec7u \u0111\u01b0\u1ee3c \u0111\u1ec7m t\u1ed1i \u0111a 20 ph\u00fat v\u00e0 t\u1ef1 l\u00e0m m\u1edbi khi c\u00f3 ng\u01b0\u1eddi s\u1eeda tr\u00ean Google Sheets.');
}
function caiLichTuDong(phut) {
  ScriptApp.getProjectTriggers().forEach(t => { if (['dongBoOTA', 'saoLuuHangNgay'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  if (phut) ScriptApp.newTrigger('dongBoOTA').timeBased().everyMinutes(phut).create();
  ScriptApp.newTrigger('saoLuuHangNgay').timeBased().everyDays(1).atHour(2).create();
  PropertiesService.getScriptProperties().setProperty('SYNC_MINUTES', String(phut || 0));
}
/** Qu\u00ean m\u1eadt kh\u1ea9u admin: s\u1eeda m\u1eadt kh\u1ea9u b\u00ean d\u01b0\u1edbi r\u1ed3i ch\u1ea1y h\u00e0m n\u00e0y. */
function datLaiMatKhauAdmin() {
  resetCache();
  const MAT_KHAU_MOI = 'admin123';
  const u = all('users').find(x => x.username === 'admin');
  if (u) { u.pass_hash = hashPassword(MAT_KHAU_MOI); u.active = 1; u.role = 'admin'; update('users', u); }
  else insert('users', { id: nextId('users'), username: 'admin', name: 'Qu\u1ea3n l\u00fd', role: 'admin', pass_hash: hashPassword(MAT_KHAU_MOI), active: 1, created_at: nowStr() });
  Logger.log('\u0110\u00e3 \u0111\u1eb7t l\u1ea1i m\u1eadt kh\u1ea9u t\u00e0i kho\u1ea3n admin.');
}
/** T\u1ef1 ki\u1ec3m tra c\u00e0i \u0111\u1eb7t: ch\u1ecdn h\u00e0m "kiemTra" r\u1ed3i b\u1ea5m Ch\u1ea1y, xem k\u1ebft qu\u1ea3 trong "Nh\u1eadt k\u00fd th\u1ef1c thi" b\u00ean d\u01b0\u1edbi. */
function kiemTra() {
  const out = [], ok = m => out.push('\u2705 ' + m), bad = m => out.push('\u274c ' + m);
  try { const vi = verInfo(); ok('Phi\u00ean b\u1ea3n code: ' + vi.version + ' (b\u1ea3n m\u1edbi nh\u1ea5t t\u1eebng ch\u1ea1y: ' + vi.latest + ')'); } catch (e) { bad('Kh\u00f4ng \u0111\u1ecdc \u0111\u01b0\u1ee3c phi\u00ean b\u1ea3n: ' + e.message); }
  ['App', 'Khach', 'Css'].forEach(n => {
    try {
      const c = HtmlService.createHtmlOutputFromFile(n).getContent();
      if (n === 'Css') { c.indexOf('</style>') > 0 ? ok('File Css \u0111\u1ea7y \u0111\u1ee7') : bad('File Css d\u00e1n thi\u1ebfu: ph\u1ea3i k\u1ebft th\u00fac b\u1eb1ng </style>'); return; }
      const full = c.indexOf('window.__scriptEnd = true;') > 0 && /<\/html>\s*$/.test(c);
      full ? ok('File ' + n + ' \u0111\u1ea7y \u0111\u1ee7 (' + c.length + ' k\u00fd t\u1ef1)') : bad('File ' + n + ' d\u00e1n thi\u1ebfu (' + c.length + ' k\u00fd t\u1ef1). X\u00f3a h\u1ebft, d\u00e1n l\u1ea1i to\u00e0n b\u1ed9; d\u00f2ng cu\u1ed1i ph\u1ea3i l\u00e0 </html>');
    } catch (e) { ok('Kh\u00f4ng c\u00f3 file HTML "' + n + '" trong Apps Script: giao di\u1ec7n ch\u1ea1y tr\u00ean GitHub (' + GITHUB_PAGES + '). N\u1ebfu mu\u1ed1n d\u00f9ng link /exec c\u0169, b\u1ea5m + \u2192 HTML, \u0111\u1eb7t t\u00ean ' + n); }
  });
  try { qrToSVG('TEST'); ok('File Qr ho\u1ea1t \u0111\u1ed9ng'); } catch (e) { bad('File Qr l\u1ed7i ho\u1eb7c ch\u01b0a c\u00f3: ' + e.message); }
  try {
    resetCache();
    const missing = Object.keys(SCHEMA).filter(k => !ss().getSheetByName(SCHEMA[k].sheet)).map(k => SCHEMA[k].sheet);
    missing.length ? bad('Thi\u1ebfu trang t\u00ednh: ' + missing.join(', ') + '. H\u00e3y ch\u1ea1y h\u00e0m caiDatLanDau') : ok('\u0110\u1ee7 ' + Object.keys(SCHEMA).length + ' trang t\u00ednh d\u1eef li\u1ec7u');
    if (!missing.length) {
      ok(all('rooms').length + ' ph\u00f2ng, ' + all('users').length + ' t\u00e0i kho\u1ea3n, ' + all('bookings').length + ' \u0111\u1eb7t ph\u00f2ng');
      if (!all('users').length) bad('Ch\u01b0a c\u00f3 t\u00e0i kho\u1ea3n n\u00e0o. H\u00e3y ch\u1ea1y h\u00e0m caiDatLanDau');
    }
  } catch (e) { bad('Kh\u00f4ng m\u1edf \u0111\u01b0\u1ee3c Google Sheets: ' + e.message); }
  try {
    const r = JSON.parse(rpc('', 'GET', '/api/public/info', {}, null));
    r.ok ? ok('M\u00e1y ch\u1ee7 tr\u1ea3 l\u1eddi b\u00ecnh th\u01b0\u1eddng') : bad('M\u00e1y ch\u1ee7 b\u00e1o l\u1ed7i: ' + r.error);
  } catch (e) { bad('M\u00e1y ch\u1ee7 l\u1ed7i: ' + e.message); }
  const url = appUrl();
  url ? ok('Link \u1ee9ng d\u1ee5ng web: ' + url) : bad('Ch\u01b0a tri\u1ec3n khai \u1ee9ng d\u1ee5ng web: Tri\u1ec3n khai \u2192 T\u00f9y ch\u1ecdn tri\u1ec3n khai m\u1edbi \u2192 \u1ee8ng d\u1ee5ng web');
  const tz = Session.getScriptTimeZone();
  tz === TZ || tz === 'Asia/Bangkok' || tz === 'Asia/Saigon' ? ok('M\u00fai gi\u1edd ' + tz) : bad('M\u00fai gi\u1edd d\u1ef1 \u00e1n \u0111ang l\u00e0 ' + tz + ', n\u00ean \u0111\u1ed5i sang GMT+7 trong C\u00e0i \u0111\u1eb7t d\u1ef1 \u00e1n');
  out.push('N\u1ebfu \u0111\u00e3 s\u1eeda code, nh\u1edb: Tri\u1ec3n khai \u2192 Qu\u1ea3n l\u00fd c\u00e1c l\u1ea7n tri\u1ec3n khai \u2192 b\u00fat ch\u00ec \u2192 Phi\u00ean b\u1ea3n m\u1edbi \u2192 Tri\u1ec3n khai.');
  Logger.log('\n' + out.join('\n'));
  return out.join('\n');
}

/** \u0110\u1ed5i m\u00e3 b\u00ed m\u1eadt trong link iCal (sau \u0111\u00f3 ph\u1ea3i d\u00e1n l\u1ea1i link m\u1edbi l\u00ean OTA). */
function doiMaICal() { PropertiesService.getScriptProperties().deleteProperty('ICAL_TOKEN'); Logger.log('M\u00e3 m\u1edbi: ' + icalToken()); }
