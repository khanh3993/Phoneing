// Mã giảm giá mẫu (dùng khi Firestore chưa có collection "coupons").
// Cấu trúc đồng nhất với document trên Firestore: id = mã viết hoa.
export const COUPONS = [
  { code: "GIAM10", type: "percent", value: 10, maxDiscount: 500000, minOrder: 1000000, active: true },
  { code: "GIAM200K", type: "fixed", value: 200000, minOrder: 2000000, active: true },
  { code: "FREESHIP", type: "freeship", value: 0, minOrder: 0, active: true },
];
