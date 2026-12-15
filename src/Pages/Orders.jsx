import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext, isFirebaseConfigured } from "../Auth/firebase";
import { cancelOrder, fetchMyOrders } from "../services/orderService";
import { formatPrice } from "../data/format";
import {
  ORDER_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  STATUS_FLOW,
  shortOrderCode,
} from "../data/orders";

const Timeline = ({ status }) => {
  if (status === "cancelled")
    return <p className="text-sm text-red-500 font-medium">Đơn hàng đã hủy</p>;
  const current = STATUS_FLOW.indexOf(status);
  return (
    <ol className="flex items-center text-xs md:text-sm">
      {STATUS_FLOW.map((s, i) => (
        <li key={s} className="flex items-center flex-1 last:flex-none">
          <span className={`flex items-center gap-2 ${i <= current ? "text-red-600 font-semibold" : "text-gray-400"}`}>
            <span className={`h-5 w-5 rounded-full border-2 flex items-center justify-center text-[10px] ${i <= current ? "bg-red-600 border-red-600 text-white" : "border-gray-300"}`}>
              {i < current || (i === current && i === STATUS_FLOW.length - 1) ? "✓" : i + 1}
            </span>
            <span className="hidden sm:inline">{ORDER_STATUS[s]}</span>
          </span>
          {i < STATUS_FLOW.length - 1 && <span className={`flex-1 h-0.5 mx-2 ${i < current ? "bg-red-600" : "bg-gray-300"}`} />}
        </li>
      ))}
    </ol>
  );
};

const Orders = () => {
  const { currentUser } = useContext(AuthContext) || {};
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    if (isFirebaseConfigured && !currentUser) return;
    fetchMyOrders(currentUser?.uid)
      .then(setOrders)
      .catch((e) => setError("Không tải được đơn hàng. " + (e.code || "")));
  };
  useEffect(load, [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async (id) => {
    if (!window.confirm("Bạn chắc chắn muốn hủy đơn hàng này?")) return;
    try {
      await cancelOrder(id);
      load();
    } catch (e) {
      setError("Không hủy được đơn hàng. " + (e.code || ""));
    }
  };

  if (isFirebaseConfigured && !currentUser) {
    return (
      <div className="mt-48 mb-24 text-center flex flex-col gap-4 items-center">
        <h1 className="text-2xl">Đơn hàng của tôi</h1>
        <p className="text-gray-500">Vui lòng đăng nhập để xem đơn hàng.</p>
        <Link to="/dang-nhap" className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500">Đăng nhập</Link>
      </div>
    );
  }

  return (
    <div className="max-w-screen-lg mx-auto mt-40 mb-24 px-4 flex flex-col gap-6">
      <h1 className="text-2xl md:text-3xl">Đơn hàng của tôi</h1>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      {orders === null && !error && <p className="text-gray-500">Đang tải...</p>}
      {orders?.length === 0 && (
        <div className="text-center py-16 text-gray-500 flex flex-col gap-4 items-center">
          Bạn chưa có đơn hàng nào.
          <Link to="/san-pham" className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500">Mua sắm ngay</Link>
        </div>
      )}
      {orders?.map((o) => (
        <div key={o.id} className="border border-gray-300 rounded p-5 flex flex-col gap-4">
          <div className="flex justify-between flex-wrap gap-2 text-sm">
            <span className="font-semibold">Đơn {shortOrderCode(o.id)}</span>
            <span className="text-gray-500">{o.createdAt.toLocaleString("vi-VN")}</span>
          </div>
          <Timeline status={o.status} />
          <div className="flex flex-col gap-2">
            {o.items.map((i) => (
              <div key={i.id} className="flex items-center gap-3 text-sm">
                <img src={i.imageSrc} alt="" className="h-12 w-12 object-contain bg-zinc-100 rounded" />
                <Link to={`/san-pham/${i.id}`} className="flex-1 hover:underline">{i.title} <span className="text-gray-500">× {i.quantity}</span></Link>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 text-sm flex flex-col gap-1">
            <div className="flex justify-between"><span>Giao tới</span><span className="text-right">{o.customer.fullName}, {o.customer.phone} — {o.customer.address}, {o.customer.city}</span></div>
            <div className="flex justify-between"><span>Thanh toán</span><span>{PAYMENT_METHODS[o.paymentMethod]} · {PAYMENT_STATUS[o.paymentStatus]}</span></div>
            {o.discount > 0 && <div className="flex justify-between"><span>Giảm giá ({o.coupon})</span><span>-{formatPrice(o.discount)}</span></div>}
            <div className="flex justify-between"><span>Phí vận chuyển</span><span>{o.shipping === 0 ? "Miễn phí" : formatPrice(o.shipping)}</span></div>
            <div className="flex justify-between font-semibold text-base"><span>Tổng cộng</span><span className="text-red-500">{formatPrice(o.total)}</span></div>
          </div>
          {o.status === "pending" && (
            <button onClick={() => handleCancel(o.id)} className="self-end text-sm border border-red-500 text-red-500 rounded px-4 py-2 hover:bg-red-50">
              Hủy đơn hàng
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default Orders;
