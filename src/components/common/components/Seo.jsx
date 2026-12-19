import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE = "Phoneing";

function upsert(selector, create) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  return el;
}
const metaByName = (name) =>
  upsert(`meta[name="${name}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("name", name);
    return m;
  });
const metaByProp = (prop) =>
  upsert(`meta[property="${prop}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("property", prop);
    return m;
  });

// Cập nhật title, meta description, canonical, Open Graph, robots và JSON-LD.
export function setMeta({ title, description, image, noindex, jsonLd }) {
  const fullTitle = title ? `${title} | ${SITE}` : `${SITE} - Điện thoại & phụ kiện công nghệ chính hãng`;
  document.title = fullTitle;
  const url = window.location.origin + window.location.pathname;
  if (description) metaByName("description").setAttribute("content", description);
  metaByName("robots").setAttribute("content", noindex ? "noindex, nofollow" : "index, follow");
  upsert('link[rel="canonical"]', () => {
    const l = document.createElement("link");
    l.setAttribute("rel", "canonical");
    return l;
  }).setAttribute("href", url);
  metaByProp("og:title").setAttribute("content", fullTitle);
  metaByProp("og:type").setAttribute("content", jsonLd ? "product" : "website");
  metaByProp("og:url").setAttribute("content", url);
  metaByProp("og:site_name").setAttribute("content", SITE);
  metaByProp("og:locale").setAttribute("content", "vi_VN");
  if (description) metaByProp("og:description").setAttribute("content", description);
  if (image)
    metaByProp("og:image").setAttribute(
      "content",
      image.startsWith("http") ? image : window.location.origin + image
    );
  const old = document.getElementById("ld-json");
  if (old) old.remove();
  if (jsonLd) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "ld-json";
    s.text = JSON.stringify(jsonLd);
    document.head.appendChild(s);
  }
}

const PAGES = {
  "/": {
    description:
      "Phoneing - mua điện thoại iPhone, Samsung, Xiaomi, OPPO và phụ kiện chính hãng. Xem thông số, so sánh sản phẩm, bảo hành rõ ràng, freeship từ 1.000.000₫.",
  },
  "/san-pham": {
    title: "Tất cả sản phẩm",
    description: "Danh sách điện thoại, tai nghe, loa và phụ kiện công nghệ chính hãng. Lọc theo hãng, giá, RAM và sắp xếp theo nhu cầu.",
  },
  "/so-sanh": {
    title: "So sánh sản phẩm",
    description: "So sánh thông số kỹ thuật và chính sách bảo hành của tối đa 3 sản phẩm cùng loại để chọn đúng máy.",
  },
  "/danh-muc": {
    title: "Danh mục sản phẩm",
    description: "Duyệt điện thoại, tai nghe, loa và phụ kiện theo danh mục tại Phoneing.",
  },
  "/gioi-thieu": {
    title: "Giới thiệu",
    description: "Giới thiệu Phoneing: cửa hàng điện thoại và phụ kiện công nghệ với thông số chi tiết, so sánh sản phẩm và chính sách bảo hành minh bạch.",
  },
  "/lien-he": {
    title: "Liên hệ",
    description: "Liên hệ Phoneing qua hotline, email hoặc đến cửa hàng để được tư vấn chọn điện thoại và phụ kiện.",
  },
  "/gio-hang": { title: "Giỏ hàng", description: "Giỏ hàng của bạn tại Phoneing.", noindex: true },
  "/thanh-toan": { title: "Thanh toán", description: "Thanh toán đơn hàng tại Phoneing.", noindex: true },
  "/don-hang": { title: "Đơn hàng của tôi", description: "Lịch sử và trạng thái đơn hàng.", noindex: true },
  "/yeu-thich": { title: "Yêu thích", description: "Sản phẩm yêu thích của bạn.", noindex: true },
  "/tai-khoan": { title: "Tài khoản", description: "Quản lý thông tin tài khoản.", noindex: true },
  "/dang-nhap": { title: "Đăng nhập", description: "Đăng nhập tài khoản Phoneing.", noindex: true },
  "/dang-ky": { title: "Đăng ký", description: "Tạo tài khoản Phoneing.", noindex: true },
};

// Đặt meta theo đường dẫn. Trang chi tiết sản phẩm tự đặt meta riêng.
export default function RouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith("/san-pham/")) return;
    const key = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
    const page = PAGES[key];
    if (page) setMeta(page);
    else setMeta({ title: "Không tìm thấy trang", description: "Trang bạn tìm không tồn tại.", noindex: true });
  }, [pathname]);
  return null;
}
