import { Fragment, useEffect, useState } from "react";
import { useProducts } from "../../context/ProductsContext";
import { formatPrice } from "../../data/format";
import { ORDER_STATUS, PAYMENT_METHODS, PAYMENT_STATUS, shortOrderCode } from "../../data/orders";
import { listAllOrders, setOrderPaid, updateOrderStatus } from "../../services/adminService";
import { Btn, Msg, PageTitle, Table, inputCls } from "./ui";

// Các bước tiếp theo hợp lệ từ mỗi trạng thái
const NEXT = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

const BADGE = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipping: "bg-purple-100 text-purple-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-200 text-gray-600",
};

const OrdersAdmin = () => {
  const { reload } = useProducts();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = () =>
    listAllOrders().then(setOrders).catch((e) => setMsg({ type: "error", text: `${e.message} ${e.code || ""}` }));
  useEffect(() => { load(); }, []);

  const change = async (o, status) => {
    if (status === "cancelled" && !window.confirm("Hủy đơn hàng này?")) return;
    try {
      const { missing } = await updateOrderStatus(o, status);
      reload(); // tồn kho có thể đã thay đổi
      setMsg(
        missing.length
          ? {
              type: "error",
              text: `Đơn ${shortOrderCode(o.id)} → ${ORDER_STATUS[status]}, nhưng KHÔNG cập nhật được tồn kho của: ${missing.join(", ")} (sản phẩm chưa có trên Firestore). Vào Sản phẩm → "Nạp dữ liệu mẫu" hoặc tạo sản phẩm đó rồi chỉnh tồn kho thủ công.`,
            }
          : { type: "ok", text: `Đơn ${shortOrderCode(o.id)} → ${ORDER_STATUS[status]}` }
      );
      await load();
    } catch (e) {
      setMsg({ type: "error", text: `${e.message} ${e.code || ""}` });
    }
  };
  const togglePaid = async (o) => {
    try {
      await setOrderPaid(o.id, o.paymentStatus !== "paid");
      await load();
    } catch (e) {
      setMsg({ type: "error", text: `${e.message} ${e.code || ""}` });
    }
  };

  const list = (orders || []).filter((o) => filter === "all" || o.status === filter);

  return (
    <div>
      <PageTitle title={`Đơn hàng (${orders?.length ?? 0})`}>
        <select className={inputCls} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </PageTitle>
      <Msg msg={msg} />
      {orders === null && !msg && <p className="text-gray-500">Đang tải...</p>}
      <Table head={["Mã đơn", "Ngày đặt", "Khách hàng", "Tổng tiền", "Thanh toán", "Trạng thái", ""]}>
        {list.map((o) => (
          <Fragment key={o.id}>
            <tr className="align-top">
              <td className="px-3 py-2 font-medium">{shortOrderCode(o.id)}</td>
              <td className="px-3 py-2 whitespace-nowrap">{o.createdAt.toLocaleString("vi-VN")}</td>
              <td className="px-3 py-2">{o.customer?.fullName}<div className="text-xs text-gray-500">{o.customer?.phone}</div></td>
              <td className="px-3 py-2 whitespace-nowrap">{formatPrice(o.total)}</td>
              <td className="px-3 py-2">{PAYMENT_STATUS[o.paymentStatus]}<div className="text-xs text-gray-500">{o.paymentMethod?.toUpperCase()}</div></td>
              <td className="px-3 py-2"><span className={`px-2 py-1 rounded text-xs ${BADGE[o.status]}`}>{ORDER_STATUS[o.status]}</span></td>
              <td className="px-3 py-2 text-right whitespace-nowrap"><Btn variant="ghost" onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? "Đóng" : "Chi tiết"}</Btn></td>
            </tr>
            {open === o.id && (
              <tr className="bg-zinc-50">
                <td colSpan={7} className="px-4 py-4">
                  <div className="grid md:grid-cols-2 gap-6 text-sm">
                    <div className="flex flex-col gap-1">
                      <b>Giao tới</b>
                      <span>{o.customer?.fullName} — {o.customer?.phone} — {o.customer?.email}</span>
                      <span>{o.customer?.address}, {o.customer?.city}</span>
                      {o.customer?.note && <span className="text-gray-500">Ghi chú: {o.customer.note}</span>}
                      <span className="mt-2">Hình thức: {PAYMENT_METHODS[o.paymentMethod]}</span>
                      {o.coupon && <span>Mã giảm giá: {o.coupon} (-{formatPrice(o.discount)})</span>}
                      <span>Phí vận chuyển: {o.shipping === 0 ? "Miễn phí" : formatPrice(o.shipping)}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <b>Sản phẩm</b>
                      {o.items.map((i) => <span key={i.id}>{i.title} × {i.quantity} — {formatPrice(i.price * i.quantity)}</span>)}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4 flex-wrap items-center">
                    {NEXT[o.status].map((s) => (
                      <Btn key={s} variant={s === "cancelled" ? "danger" : "primary"} onClick={() => change(o, s)}>
                        {s === "cancelled" ? "Hủy đơn" : `→ ${ORDER_STATUS[s]}`}
                      </Btn>
                    ))}
                    {o.status !== "cancelled" && (
                      <Btn variant="ghost" onClick={() => togglePaid(o)}>
                        {o.paymentStatus === "paid" ? "Đánh dấu chưa thanh toán" : "Xác nhận đã nhận tiền"}
                      </Btn>
                    )}
                    <span className="text-xs text-gray-500">Xác nhận đơn sẽ trừ tồn kho; hủy đơn đã xác nhận sẽ hoàn kho.</span>
                  </div>
                </td>
              </tr>
            )}
          </Fragment>
        ))}
      </Table>
    </div>
  );
};

export default OrdersAdmin;
