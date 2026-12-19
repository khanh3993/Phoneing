import { collection, getDocs } from "firebase/firestore";
import { firestore } from "../Auth/firebase";
import { CATEGORIES, PRODUCTS } from "../data/products";

// Lấy sản phẩm từ Firestore (collection "products").
// Nếu chưa cấu hình Firebase, collection rỗng hoặc lỗi mạng -> dùng dữ liệu mẫu.
export const fetchProducts = async () => {
  if (!firestore) return PRODUCTS;
  try {
    const snapshot = await getDocs(collection(firestore, "products"));
    if (snapshot.empty) return PRODUCTS;
    return snapshot.docs.map((d) => ({
      quantity: 0,
      discount: "",
      stars: 4,
      rates: 0,
      colors: [],
      specs: {},
      warranty: null,
      ...d.data(),
      id: d.id,
    }));
  } catch (error) {
    console.error("Không tải được sản phẩm từ Firestore:", error);
    return PRODUCTS;
  }
};

// Danh mục: Firestore "categories" (sắp theo order), luôn gộp đủ các danh mục Phụ kiện di động
export const fetchCategories = async () => {
  if (!firestore) return CATEGORIES;
  try {
    const snapshot = await getDocs(collection(firestore, "categories"));
    if (snapshot.empty) return CATEGORIES;
    const fromDb = snapshot.docs
      .map((d) => d.data())
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((c) => c.name)
      .filter((name) => name && name !== "Phụ kiện");
    return [...new Set([...fromDb, ...CATEGORIES])];
  } catch (error) {
    console.error("Không tải được danh mục:", error);
    return CATEGORIES;
  }
};
