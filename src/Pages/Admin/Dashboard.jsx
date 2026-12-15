import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProducts } from "../../context/ProductsContext";
import { formatPrice } from "../../data/format";
import { ORDER_STATUS, shortOrderCode } from "../../data/orders";
import { listAllOrders, listUsers } from "../../services/adminService";
import { Msg, PageTitle } from "./ui";

const Card = ({ label, value, sub }) => (
  <div className="bg-white border border-gray-200 rounded p-4">
    <div className="text-sm text-gray-500">{label}</div>
    <div className="text-2xl font-semibold mt-1">{value}</div>
    {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
  </div>
);

const Dashboard = () => {
  const { products } = useProducts();
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    Promise.all([listAllOrders(), listUsers()])
      .then(([o, u]) => { setOrders(o); setUsers(u); })
      .catch((e) => setMsg({ type: "error", text: `${e.message} ${e.code || ""}` }));
  }, []);

  const valid = orders.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const byStatus = Object.keys(ORDER_STATUS).map((k) => ({ k, n: orders.filter((o) => o.status === k).length }));
  const maxN = Math.max(1, ...byStatus.map((b) => b.n));
  const lowStock = products.filter((p) => (p.stock ?? 0) <= 5);

  // Doanh thu 7 ngày gần nhất
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const perDay = days.map((d) => {
    const next = new Date(d); next.setDate(d.getDate() + 1);
    return valid.filter((o) => o.createdAt >= d && o.createdAt < next).reduce((s, o) => s + o.total, 0);
  });
  const maxDay = Math.max(1, ...perDay);

  return (
    <div className="flex flex-col gap-6">
      <PageTitle title="Tổng quan" />
      <Msg msg={msg} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="Doanh thu (không tính đơn hủy)" value={formatPrice(revenue)} />
        <Card label="Đơn hàng" value={orders.length} sub={`${orders.filter((o) => o.status === "pending").length} đơn chờ xác nhận`} />
        <Card label="Khách hàng" value={users.length} />
        <Card label="Sản phẩm" value={products.length} sub={`${lowStock.length} sản phẩm sắp hết hàng`} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded p-4">
          <h2 className="font-medium mb-3">Doanh thu 7 ngày gần nhất</h2>
          <div className="flex items-end gap-2 h-40">
            {perDay.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full gap-1" title={formatPrice(v)}>
                <div className="w-full bg-red-500 rounded-t" style={{ height: `${(v / maxDay) * 100}%`, minHeight: v ? 4 : 0 }} />
                <span className="text-[10px] text-gray-500">{days[i].getDate()}/{days[i].getMonth() + 1}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded p-4">
          <h2 className="font-medium mb-3">Đơn hàng theo trạng thái</h2>
          <div className="flex flex-col gap-2">
            {byStatus.map((b) => (
              <div key={b.k} className="flex items-center gap-3 text-sm">
                <span className="w-28">{ORDER_STATUS[b.k]}</span>
                <div className="flex-1 bg-zinc-100 rounded h-4"><div className="bg-black h-4 rounded" style={{ width: `${(b.n / maxN) * 100}%` }} /></div>
                <span className="w-6 text-right">{b.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded p-4">
          <div className="flex justify-between mb-3"><h2 className="font-medium">Đơn hàng mới nhất</h2><Link to="/admin/orders" className="text-sm underline">Xem tất cả</Link></div>
          {orders.slice(0, 5).map((o) => (
            <div key={o.id} className="flex justify-between text-sm py-1 border-b border-gray-100 last:border-0">
              <span>{shortOrderCode(o.id)} · {o.customer?.fullName}</span>
              <span>{formatPrice(o.total)} · {ORDER_STATUS[o.status]}</span>
            </div>
          ))}
          {orders.length === 0 && <p className="text-sm text-gray-500">Chưa có đơn hàng.</p>}
        </div>
        <div className="bg-white border border-gray-200 rounded p-4">
          <div className="flex justify-between mb-3"><h2 className="font-medium">Sắp hết hàng (≤ 5)</h2><Link to="/admin/products" className="text-sm underline">Quản lý</Link></div>
          {lowStock.slice(0, 6).map((p) => (
            <div key={p.id} className="flex justify-between text-sm py-1 border-b border-gray-100 last:border-0"><span>{p.title}</span><span className="text-red-500">{p.stock ?? 0}</span></div>
          ))}
          {lowStock.length === 0 && <p className="text-sm text-gray-500">Tồn kho ổn định.</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
