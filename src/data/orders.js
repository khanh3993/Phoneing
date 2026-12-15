import { formatPrice } from "./format";

export const FREE_SHIP_FROM = 1_000_000;
export const SHIPPING_FEE = 30_000;

export const ORDER_STATUS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao hàng",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};
// Các bước hiển thị trên thanh tiến trình (đơn hủy hiển thị riêng)
export const STATUS_FLOW = ["pending", "confirmed", "shipping", "completed"];

export const PAYMENT_METHODS = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank: "Chuyển khoản ngân hàng",
  card: "Thẻ (thanh toán thử nghiệm - sandbox)",
};

export const PAYMENT_STATUS = { unpaid: "Chưa thanh toán", paid: "Đã thanh toán" };

// Thông tin tài khoản nhận chuyển khoản (ví dụ, thay bằng thông tin thật khi triển khai)
export const BANK_INFO = {
  bank: "Ngân hàng ABC",
  account: "0123456789",
  owner: "CONG TY PHONEING",
};

export const shippingFor = (subtotal, coupon) =>
  subtotal === 0 || subtotal >= FREE_SHIP_FROM || coupon?.type === "freeship"
    ? 0
    : SHIPPING_FEE;

export const discountFor = (subtotal, coupon) => {
  if (!coupon) return 0;
  if (coupon.type === "percent") {
    const raw = Math.round((subtotal * coupon.value) / 100);
    return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  }
  if (coupon.type === "fixed") return Math.min(coupon.value, subtotal);
  return 0;
};

export const computeTotals = (items, coupon) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = discountFor(subtotal, coupon);
  const shipping = shippingFor(subtotal, coupon);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
};

export const couponLabel = (c) =>
  c.type === "percent"
    ? `Giảm ${c.value}%${c.maxDiscount ? ` (tối đa ${formatPrice(c.maxDiscount)})` : ""}`
    : c.type === "fixed"
    ? `Giảm ${formatPrice(c.value)}`
    : "Miễn phí vận chuyển";

export const shortOrderCode = (id) => `PH${String(id).slice(-6).toUpperCase()}`;
