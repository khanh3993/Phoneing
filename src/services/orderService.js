import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { firestore } from "../Auth/firebase";
import { COUPONS } from "../data/coupons";
import { formatPrice } from "../data/format";

const LOCAL_KEY = "orders";
const readLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY)) || [];
  } catch {
    return [];
  }
};

// ---------- Mã giảm giá ----------
export const validateCoupon = async (rawCode, subtotal) => {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, reason: "Vui lòng nhập mã giảm giá." };

  let coupon = null;
  if (firestore) {
    try {
      const snap = await getDoc(doc(firestore, "coupons", code));
      if (snap.exists()) coupon = { code, ...snap.data() };
    } catch (e) {
      console.error("Không đọc được mã giảm giá từ Firestore:", e);
    }
  }
  if (!coupon) coupon = COUPONS.find((c) => c.code === code) || null;

  if (!coupon || coupon.active === false)
    return { ok: false, reason: "Mã giảm giá không tồn tại hoặc đã hết hạn." };
  if (coupon.expiresAt?.toMillis && coupon.expiresAt.toMillis() < Date.now())
    return { ok: false, reason: "Mã giảm giá đã hết hạn." };
  if (coupon.maxUses > 0 && (coupon.usedCount || 0) >= coupon.maxUses)
    return { ok: false, reason: "Mã giảm giá đã hết lượt sử dụng." };
  if (subtotal < (coupon.minOrder || 0))
    return {
      ok: false,
      reason: `Đơn hàng tối thiểu ${formatPrice(coupon.minOrder)} để dùng mã này.`,
    };
  return { ok: true, coupon };
};

// ---------- Đơn hàng ----------
// Trả về id đơn hàng. Không có Firebase -> lưu localStorage (chế độ demo).
export const createOrder = async (order) => {
  if (!firestore) {
    const id = `local${Date.now()}`;
    const saved = { ...order, id, createdAt: new Date().toISOString() };
    localStorage.setItem(LOCAL_KEY, JSON.stringify([saved, ...readLocal()]));
    return id;
  }
  const ref = await addDoc(collection(firestore, "orders"), {
    ...order,
    createdAt: serverTimestamp(),
  });
  return ref.id;
};

const normalize = (id, data) => ({
  ...data,
  id,
  createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt),
});

export const fetchMyOrders = async (userId) => {
  if (!firestore) return readLocal().map((o) => normalize(o.id, o));
  // Sắp xếp phía client để không cần tạo composite index trên Firestore
  const snap = await getDocs(query(collection(firestore, "orders"), where("userId", "==", userId)));
  return snap.docs
    .map((d) => normalize(d.id, d.data()))
    .sort((a, b) => b.createdAt - a.createdAt);
};

export const fetchOrder = async (id) => {
  if (!firestore) {
    const o = readLocal().find((x) => x.id === id);
    return o ? normalize(o.id, o) : null;
  }
  const snap = await getDoc(doc(firestore, "orders", id));
  return snap.exists() ? normalize(snap.id, snap.data()) : null;
};

export const cancelOrder = async (id) => {
  if (!firestore) {
    localStorage.setItem(
      LOCAL_KEY,
      JSON.stringify(readLocal().map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)))
    );
    return;
  }
  await updateDoc(doc(firestore, "orders", id), { status: "cancelled" });
};

