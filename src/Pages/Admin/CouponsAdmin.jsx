import { useEffect, useState } from "react";
import { Timestamp } from "firebase/firestore";
import { deleteCoupon, listCoupons, saveCoupon } from "../../services/adminService";
import { couponLabel } from "../../data/orders";
import { formatPrice } from "../../data/format";
import { Btn, Field, Msg, PageTitle, Table, inputCls } from "./ui";

const EMPTY = { code: "", type: "percent", value: "", maxDiscount: "", minOrder: "", maxUses: "", expires: "", active: true };

const CouponsAdmin = () => {
  const [coupons, setCoupons] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState(null);

  const load = () =>
    listCoupons().then(setCoupons).catch((e) => setMsg({ type: "error", text: `${e.message} ${e.code || ""}` }));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!/^[A-Z0-9]{3,20}$/.test(code)) return setMsg({ type: "error", text: "Mã gồm 3–20 chữ cái/số, không dấu." });
    if (form.type !== "freeship" && !(Number(form.value) > 0)) return setMsg({ type: "error", text: "Nhập giá trị giảm lớn hơn 0." });
    if (form.type === "percent" && Number(form.value) > 100) return setMsg({ type: "error", text: "Phần trăm tối đa 100." });
    const data = {
      type: form.type,
      value: form.type === "freeship" ? 0 : Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      active: form.active,
    };
    if (Number(form.maxUses) > 0) data.maxUses = Math.floor(Number(form.maxUses));
    if (form.expires) data.expiresAt = Timestamp.fromDate(new Date(`${form.expires}T23:59:59`));
    if (form.type === "percent" && form.maxDiscount) data.maxDiscount = Number(form.maxDiscount);
    try {
      await saveCoupon(code, data);
      setMsg({ type: "ok", text: `Đã lưu mã ${code}.` });
      setForm(EMPTY);
      await load();
    } catch (err) {
      setMsg({ type: "error", text: `${err.message} ${err.code || ""}` });
    }
  };

  const toggle = async (c) => {
    const { code, ...rest } = c;
    await saveCoupon(code, { ...rest, active: c.active === false });
    load();
  };
  const remove = async (c) => {
    if (!window.confirm(`Xóa mã ${c.code}?`)) return;
    await deleteCoupon(c.code);
    load();
  };

  return (
    <div className="max-w-4xl">
      <PageTitle title="Mã giảm giá" />
      <Msg msg={msg} />
      <form onSubmit={submit} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 items-end mb-6 bg-white border border-gray-200 rounded p-4">
        <Field label="Mã"><input className={inputCls} value={form.code} onChange={set("code")} placeholder="VD: TET2027" /></Field>
        <Field label="Loại">
          <select className={inputCls} value={form.type} onChange={set("type")}>
            <option value="percent">Giảm %</option>
            <option value="fixed">Giảm số tiền</option>
            <option value="freeship">Miễn phí ship</option>
          </select>
        </Field>
        <Field label={form.type === "percent" ? "Giá trị (%)" : "Giá trị (₫)"}>
          <input type="number" min="0" className={inputCls} value={form.value} onChange={set("value")} disabled={form.type === "freeship"} />
        </Field>
        <Field label="Giảm tối đa (₫)">
          <input type="number" min="0" className={inputCls} value={form.maxDiscount} onChange={set("maxDiscount")} disabled={form.type !== "percent"} />
        </Field>
        <Field label="Đơn tối thiểu (₫)"><input type="number" min="0" className={inputCls} value={form.minOrder} onChange={set("minOrder")} /></Field>
        <Field label="Số lượt tối đa"><input type="number" min="0" className={inputCls} value={form.maxUses} onChange={set("maxUses")} placeholder="Trống = không giới hạn" /></Field>
        <Field label="Hạn dùng"><input type="date" className={inputCls} value={form.expires} onChange={set("expires")} /></Field>
        <Btn type="submit">Lưu mã</Btn>
      </form>
      <Table head={["Mã", "Ưu đãi", "Đơn tối thiểu", "Lượt dùng", "Hạn", "Trạng thái", ""]}>
        {(coupons || []).map((c) => (
          <tr key={c.code}>
            <td className="px-3 py-2 font-medium">{c.code}</td>
            <td className="px-3 py-2">{couponLabel(c)}</td>
            <td className="px-3 py-2">{formatPrice(c.minOrder || 0)}</td>
            <td className="px-3 py-2">{c.usedCount || 0}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
            <td className="px-3 py-2">{c.expiresAt?.toDate ? c.expiresAt.toDate().toLocaleDateString("vi-VN") : "—"}</td>
            <td className="px-3 py-2">{c.active === false ? "Tắt" : "Đang bật"}</td>
            <td className="px-3 py-2 text-right whitespace-nowrap">
              <Btn variant="ghost" onClick={() => toggle(c)}>{c.active === false ? "Bật" : "Tắt"}</Btn>{" "}
              <Btn variant="danger" onClick={() => remove(c)}>Xóa</Btn>
            </td>
          </tr>
        ))}
      </Table>
      <p className="text-xs text-gray-500 mt-3">Mã mẫu GIAM10, GIAM200K, FREESHIP luôn dùng được khi chưa có mã tương ứng trên Firestore; tạo mã cùng tên ở đây để ghi đè hoặc tắt.</p>
    </div>
  );
};

export default CouponsAdmin;
