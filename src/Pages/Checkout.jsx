/* eslint-disable react/prop-types */
import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { AuthContext, auth, firestore, isFirebaseConfigured } from "../Auth/firebase";
import ActiveLastBreadcrumb from "../components/common/components/Link";
import { formatPrice } from "../data/format";
import {
  BANK_INFO,
  PAYMENT_METHODS,
  computeTotals,
  couponLabel,
  FREE_SHIP_FROM,
} from "../data/orders";
import { createOrder, validateCoupon } from "../services/orderService";

const inputCls =
  "rounded bg-gray-100 px-4 py-3 text-sm md:text-base outline-none border border-transparent focus:border-gray-300 w-full";

const Field = ({ label, error, children }) => (
  <label className="flex flex-col gap-1">
    <span className="text-sm md:text-base text-gray-500">{label}</span>
    {children}
    {error && <span className="text-xs text-red-500">{error}</span>}
  </label>
);

// Thanh toán thẻ chỉ là MÔ PHỎNG (sandbox): không gửi và không lưu số thẻ.
const SANDBOX_OK = "4242424242424242";
const SANDBOX_DECLINED = "4000000000000002";

const validate = (f, method, card) => {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Vui lòng nhập họ tên.";
  if (!/^(0|\+84)\d{9}$/.test(f.phone.replace(/\s/g, "")))
    e.phone = "Số điện thoại không hợp lệ (VD: 0901234567).";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Email không hợp lệ.";
  if (f.address.trim().length < 5) e.address = "Vui lòng nhập địa chỉ nhận hàng.";
  if (f.city.trim().length < 2) e.city = "Vui lòng nhập tỉnh/thành phố.";
  if (method === "card") {
    const num = card.number.replace(/\s/g, "");
    if (!/^\d{16}$/.test(num)) e.cardNumber = "Số thẻ gồm 16 chữ số.";
    const m = card.exp.match(/^(\d{2})\/(\d{2})$/);
    const now = new Date();
    if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1]) <= now)
      e.cardExp = "Ngày hết hạn không hợp lệ (MM/YY).";
    if (!/^\d{3}$/.test(card.cvv)) e.cardCvv = "CVV gồm 3 chữ số.";
  }
  return e;
};

const Checkout = () => {
  const { cartItems, setCartItems } = useCart();
  const { currentUser } = useContext(AuthContext) || {};
  const { products, reload } = useProducts();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    note: "",
  });
  const [method, setMethod] = useState("cod");
  const [card, setCard] = useState({ number: "", exp: "", cvv: "" });
  const [errors, setErrors] = useState({});
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const needLogin = isFirebaseConfigured && !currentUser;
  const { subtotal, discount, shipping, total } = computeTotals(cartItems, coupon);

  // Điền sẵn thông tin từ hồ sơ tài khoản
  useEffect(() => {
    const load = async () => {
      if (!firestore || !auth?.currentUser) return;
      try {
        const snap = await getDoc(doc(firestore, "users", auth.currentUser.uid));
        const u = snap.exists() ? snap.data() : {};
        setForm((f) => ({
          ...f,
          fullName: f.fullName || [u.lastName, u.firstName].filter(Boolean).join(" "),
          email: f.email || u.email || auth.currentUser.email || "",
          address: f.address || u.address || "",
        }));
      } catch (e) {
        console.error("Không tải được hồ sơ:", e);
      }
    };
    load();
  }, [currentUser]);

  // Mã giảm giá có thể không còn hợp lệ khi giỏ hàng thay đổi
  useEffect(() => {
    if (coupon && subtotal < (coupon.minOrder || 0)) {
      setCoupon(null);
      setCouponMsg({ type: "error", text: "Giỏ hàng thay đổi, mã giảm giá không còn đủ điều kiện." });
    }
  }, [subtotal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Làm mới tồn kho khi vào trang thanh toán, rồi đối chiếu với giỏ hàng.
  useEffect(() => { reload?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const stockIssues = cartItems
    .map((i) => {
      const p = products.find((x) => x.id === i.id);
      if (!p || typeof p.stock !== "number") return null;
      return i.quantity > p.stock ? { title: i.title, stock: p.stock, quantity: i.quantity } : null;
    })
    .filter(Boolean);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const applyCoupon = async () => {
    const r = await validateCoupon(couponInput, subtotal);
    if (r.ok) {
      setCoupon(r.coupon);
      setCouponMsg({ type: "ok", text: `Đã áp dụng ${r.coupon.code}: ${couponLabel(r.coupon)}` });
    } else {
      setCoupon(null);
      setCouponMsg({ type: "error", text: r.reason });
    }
  };

  const placeOrder = async (ev) => {
    ev.preventDefault();
    setSubmitError("");
    const errs = validate(form, method, card);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (cartItems.length === 0) return setSubmitError("Giỏ hàng đang trống.");
    if (needLogin) return setSubmitError("Vui lòng đăng nhập để đặt hàng.");
    if (stockIssues.length)
      return setSubmitError("Một số sản phẩm không đủ hàng, vui lòng giảm số lượng trong giỏ.");

    setSubmitting(true);
    try {
      let paymentStatus = "unpaid";
      if (method === "card") {
        await new Promise((r) => setTimeout(r, 1200)); // giả lập cổng thanh toán
        const num = card.number.replace(/\s/g, "");
        if (num === SANDBOX_OK) paymentStatus = "paid";
        else {
          setSubmitError(
            num === SANDBOX_DECLINED
              ? "Thanh toán thử nghiệm bị từ chối."
              : `Thẻ thử nghiệm không hợp lệ. Dùng số ${SANDBOX_OK} để thanh toán thành công.`
          );
          setSubmitting(false);
          return;
        }
      }

      const order = {
        userId: currentUser?.uid || "guest",
        items: cartItems.map((i) => ({
          id: i.id,
          title: i.title,
          price: i.price,
          quantity: i.quantity,
          imageSrc: i.imageSrc,
        })),
        customer: { ...form, fullName: form.fullName.trim() },
        paymentMethod: method,
        paymentStatus,
        status: "pending",
        subtotal,
        discount,
        shipping,
        total,
        coupon: coupon ? coupon.code : null,
      };
      const id = await createOrder(order);

      // Lưu lại địa chỉ vào hồ sơ (merge để không ghi đè role)
      if (firestore && auth?.currentUser) {
        setDoc(
          doc(firestore, "users", auth.currentUser.uid),
          { email: form.email, address: form.address },
          { merge: true }
        ).catch(() => {});
      }

      setCartItems([]);
      localStorage.setItem("cartItems", "[]");
      navigate(`/dat-hang-thanh-cong/${id}`, { replace: true });
    } catch (e) {
      console.error(e);
      setSubmitError("Không đặt được hàng, vui lòng thử lại. " + (e.code || ""));
      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="mt-48 mb-24 text-center flex flex-col gap-6 items-center">
        <h1 className="text-3xl">Giỏ hàng trống</h1>
        <Link to="/san-pham" className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-screen-lg mx-auto mt-36 md:mt-48 px-4 mb-24 flex flex-col gap-8">
      <ActiveLastBreadcrumb path="Trang chủ/Thanh toán" />
      {needLogin && (
        <div className="bg-yellow-50 border border-yellow-300 rounded p-4 text-sm">
          Bạn cần <Link to="/dang-nhap" className="underline font-semibold">đăng nhập</Link> để đặt hàng.
        </div>
      )}
      {!isFirebaseConfigured && (
        <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm">
          Chế độ demo: chưa cấu hình Firebase nên đơn hàng chỉ lưu trong trình duyệt này.
        </div>
      )}

      <form onSubmit={placeOrder} noValidate className="flex flex-col md:flex-row gap-12">
        <div className="flex-1 flex flex-col gap-5">
          <h1 className="text-2xl md:text-3xl font-medium">Thông tin giao hàng</h1>
          <Field label="Họ và tên *" error={errors.fullName}>
            <input className={inputCls} value={form.fullName} onChange={set("fullName")} autoComplete="name" />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Số điện thoại *" error={errors.phone}>
              <input className={inputCls} value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" />
            </Field>
            <Field label="Email *" error={errors.email}>
              <input className={inputCls} value={form.email} onChange={set("email")} type="email" autoComplete="email" />
            </Field>
          </div>
          <Field label="Địa chỉ nhận hàng *" error={errors.address}>
            <input className={inputCls} value={form.address} onChange={set("address")} autoComplete="street-address" />
          </Field>
          <Field label="Tỉnh / Thành phố *" error={errors.city}>
            <input className={inputCls} value={form.city} onChange={set("city")} />
          </Field>
          <Field label="Ghi chú đơn hàng">
            <textarea className={inputCls} rows={2} value={form.note} onChange={set("note")} />
          </Field>

          <h2 className="text-xl font-medium mt-4">Phương thức thanh toán</h2>
          <div className="flex flex-col gap-3">
            {Object.entries(PAYMENT_METHODS).map(([key, label]) => (
              <label key={key} className={`flex items-center gap-3 border rounded p-3 cursor-pointer ${method === key ? "border-red-500 bg-red-50" : "border-gray-300"}`}>
                <input type="radio" name="paymentMethod" value={key} checked={method === key} onChange={() => setMethod(key)} />
                {label}
              </label>
            ))}
          </div>

          {method === "bank" && (
            <div className="bg-zinc-100 rounded p-4 text-sm flex flex-col gap-1">
              <span>Chuyển khoản tới: <b>{BANK_INFO.bank}</b></span>
              <span>Số tài khoản: <b>{BANK_INFO.account}</b> — {BANK_INFO.owner}</span>
              <span>Nội dung: <b>Họ tên + số điện thoại</b>. Đơn sẽ được xác nhận sau khi cửa hàng nhận được tiền.</span>
            </div>
          )}
          {method === "card" && (
            <div className="bg-zinc-100 rounded p-4 flex flex-col gap-4">
              <p className="text-xs text-gray-600">
                Chế độ thử nghiệm: không có giao dịch thật và thông tin thẻ không được lưu. Dùng thẻ <b>4242 4242 4242 4242</b> (bất kỳ ngày hết hạn tương lai và CVV 3 số) để thanh toán thành công.
              </p>
              <Field label="Số thẻ" error={errors.cardNumber}>
                <input className={inputCls} value={card.number} inputMode="numeric" maxLength={19}
                  onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "") })} placeholder="4242 4242 4242 4242" />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Hết hạn (MM/YY)" error={errors.cardExp}>
                  <input className={inputCls} value={card.exp} maxLength={5} placeholder="12/30"
                    onChange={(e) => setCard({ ...card, exp: e.target.value })} />
                </Field>
                <Field label="CVV" error={errors.cardCvv}>
                  <input className={inputCls} value={card.cvv} maxLength={3} inputMode="numeric"
                    onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "") })} />
                </Field>
              </div>
            </div>
          )}
        </div>

        <aside className="md:w-[400px] flex flex-col gap-4 h-fit border border-gray-300 rounded p-5">
          <h2 className="text-xl font-medium">Đơn hàng ({cartItems.length})</h2>
          {cartItems.map((i) => (
            <div key={i.id} className="flex items-center gap-3 text-sm">
              <img src={i.imageSrc} alt="" className="h-12 w-12 object-contain bg-zinc-100 rounded" />
              <span className="flex-1">{i.title} <span className="text-gray-500">× {i.quantity}</span></span>
              <span>{formatPrice(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="flex gap-2">
            <input className={inputCls} placeholder="Mã giảm giá" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
            <button type="button" onClick={applyCoupon} className="bg-black text-white px-4 rounded whitespace-nowrap hover:bg-gray-800">Áp dụng</button>
          </div>
          {couponMsg.text && (
            <p className={`text-xs ${couponMsg.type === "ok" ? "text-green" : "text-red-500"}`}>{couponMsg.text}</p>
          )}
          <p className="text-xs text-gray-500">Thử mã: GIAM10, GIAM200K, FREESHIP</p>
          <div className="flex flex-col gap-2 border-t pt-3 text-sm md:text-base">
            <Row label="Tạm tính" value={formatPrice(subtotal)} />
            {discount > 0 && <Row label={`Giảm giá (${coupon.code})`} value={`-${formatPrice(discount)}`} />}
            <Row label="Phí vận chuyển" value={shipping === 0 ? "Miễn phí" : formatPrice(shipping)} />
            {shipping > 0 && (
              <p className="text-xs text-gray-500">Miễn phí vận chuyển cho đơn từ {formatPrice(FREE_SHIP_FROM)}.</p>
            )}
            <div className="flex justify-between font-semibold text-lg border-t pt-3">
              <span>Tổng cộng</span><span className="text-red-500">{formatPrice(total)}</span>
            </div>
          </div>
          {stockIssues.map((x) => (
            <p key={x.title} className="text-sm text-red-500">
              {x.title}: chỉ còn {x.stock} sản phẩm (giỏ đang có {x.quantity}).
            </p>
          ))}
          {submitError && <p className="text-sm text-red-500">{submitError}</p>}
          <button type="submit" disabled={submitting || needLogin}
            className="bg-red-600 text-white py-3 rounded hover:bg-red-500 disabled:bg-gray-300 disabled:cursor-not-allowed">
            {submitting ? "Đang xử lý..." : "Đặt hàng"}
          </button>
        </aside>
      </form>
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between"><span>{label}</span><span>{value}</span></div>
);

export default Checkout;
