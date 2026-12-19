import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { firestore } from "../Auth/firebase";

const need = () => {
  if (!firestore) throw new Error("Chưa cấu hình Firebase (.env).");
  return firestore;
};

export const slugify = (text) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toDate = (v) => (v?.toDate ? v.toDate() : v ? new Date(v) : null);

// ---------- Sản phẩm ----------
export const saveProduct = async (id, data) => {
  const db = need();
  const finalId = id || slugify(data.title);
  if (!finalId) throw new Error("Tên sản phẩm không hợp lệ.");
  await setDoc(doc(db, "products", finalId), data, { merge: true });
  return finalId;
};
export const saveProductsBatch = async (products) => {
  const db = need();
  const batch = writeBatch(db);
  for (const item of products) {
    const { id, galleryImages, externalId, ...data } = item;
    void galleryImages;
    void externalId;
    const finalId = id || slugify(data.title);
    if (finalId) {
      batch.set(doc(db, "products", finalId), data, { merge: true });
    }
  }
  await batch.commit();
};
export const deleteProduct = (id) => deleteDoc(doc(need(), "products", id));

// ---------- Danh mục ----------
export const listCategories = async () => {
  const snap = await getDocs(collection(need(), "categories"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};
export const saveCategory = async (id, data) => {
  const finalId = id || slugify(data.name);
  await setDoc(doc(need(), "categories", finalId), data, { merge: true });
  return finalId;
};
export const deleteCategory = (id) => deleteDoc(doc(need(), "categories", id));

// ---------- Mã giảm giá ----------
export const listCoupons = async () => {
  const snap = await getDocs(collection(need(), "coupons"));
  return snap.docs.map((d) => ({ code: d.id, ...d.data(), expiresAt: toDate(d.data().expiresAt) }));
};
export const saveCoupon = (code, data) =>
  setDoc(doc(need(), "coupons", code.trim().toUpperCase()), data, { merge: true });
export const deleteCoupon = (code) => deleteDoc(doc(need(), "coupons", code));

// ---------- Đơn hàng ----------
export const listAllOrders = async () => {
  const snap = await getDocs(collection(need(), "orders"));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data(), createdAt: toDate(d.data().createdAt) || new Date(0) }))
    .sort((a, b) => b.createdAt - a.createdAt);
};

const RESERVED = ["confirmed", "shipping", "completed"]; // trạng thái đã trừ kho

// Cập nhật trạng thái; tự trừ kho khi xác nhận và hoàn kho khi hủy đơn đã xác nhận.
// Trả về { patch, missing }: missing = sản phẩm chưa có trên Firestore nên không trừ/hoàn kho được.
export const updateOrderStatus = async (order, newStatus) => {
  const db = need();
  const batch = writeBatch(db);
  const missing = [];
  const wasReserved = RESERVED.includes(order.status);
  const willReserve = RESERVED.includes(newStatus);
  if (wasReserved !== willReserve) {
    const delta = willReserve ? -1 : 1;
    for (const item of order.items) {
      const ref = doc(db, "products", item.id);
      if ((await getDoc(ref)).exists()) batch.update(ref, { stock: increment(delta * item.quantity) });
      else missing.push(item.title || item.id);
    }
  }
  // Tính một lượt dùng mã giảm giá khi đơn được xác nhận lần đầu
  // (khách không có quyền ghi collection coupons nên admin cập nhật ở bước này)
  if (order.status === "pending" && newStatus === "confirmed" && order.coupon) {
    const cref = doc(db, "coupons", order.coupon);
    if ((await getDoc(cref)).exists()) batch.update(cref, { usedCount: increment(1) });
  }
  const patch = { status: newStatus };
  // Đơn COD hoàn thành = đã thu tiền
  if (newStatus === "completed" && order.paymentMethod === "cod") patch.paymentStatus = "paid";
  batch.update(doc(db, "orders", order.id), patch);
  await batch.commit();
  return { patch, missing };
};
export const setOrderPaid = (id, paid) =>
  setDoc(doc(need(), "orders", id), { paymentStatus: paid ? "paid" : "unpaid" }, { merge: true });

// ---------- Khách hàng ----------
export const listUsers = async () => {
  const snap = await getDocs(collection(need(), "users"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};
export const setUserRole = (uid, role) =>
  setDoc(doc(need(), "users", uid), { role }, { merge: true });

// Nạp dữ liệu mẫu (sản phẩm + danh mục) lên Firestore từ giao diện admin
export const seedSampleData = async (products, categories) => {
  const db = need();
  const batch = writeBatch(db);
  products.forEach(({ id, ...data }) => batch.set(doc(db, "products", id), data));
  categories.forEach((name, i) => batch.set(doc(db, "categories", slugify(name)), { name, order: i }));
  await batch.commit();
};
