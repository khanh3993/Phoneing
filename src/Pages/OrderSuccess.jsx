import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchOrder } from "../services/orderService";
import { formatPrice } from "../data/format";
import { BANK_INFO, PAYMENT_METHODS, PAYMENT_STATUS, shortOrderCode } from "../data/orders";

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(undefined);

  useEffect(() => {
    fetchOrder(id).then(setOrder).catch(() => setOrder(null));
  }, [id]);

  return (
    <div className="max-w-xl mx-auto mt-48 mb-24 px-4 flex flex-col gap-5 text-center items-center">
      <div className="text-5xl text-green">✓</div>
      <h1 className="text-2xl md:text-3xl font-semibold">Đặt hàng thành công!</h1>
      <p className="text-gray-600">
        Mã đơn hàng: <b>{shortOrderCode(id)}</b>
      </p>
      {order && (
        <div className="w-full border border-gray-300 rounded p-5 text-left text-sm flex flex-col gap-2">
          <div className="flex justify-between"><span>Thanh toán</span><span>{PAYMENT_METHODS[order.paymentMethod]}</span></div>
          <div className="flex justify-between"><span>Trạng thái thanh toán</span><span>{PAYMENT_STATUS[order.paymentStatus]}</span></div>
          <div className="flex justify-between font-semibold"><span>Tổng thanh toán</span><span className="text-red-500">{formatPrice(order.total)}</span></div>
          {order.paymentMethod === "bank" && (
            <p className="bg-zinc-100 rounded p-3 mt-2">
              Vui lòng chuyển khoản <b>{formatPrice(order.total)}</b> tới {BANK_INFO.bank} — STK <b>{BANK_INFO.account}</b> ({BANK_INFO.owner}), nội dung: <b>{shortOrderCode(id)}</b>.
            </p>
          )}
        </div>
      )}
      <div className="flex gap-4 flex-wrap justify-center">
        <Link to="/orders" className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500">Xem đơn hàng của tôi</Link>
        <Link to="/allProducts" className="border border-gray-400 px-8 py-3 rounded hover:bg-gray-100">Tiếp tục mua sắm</Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
