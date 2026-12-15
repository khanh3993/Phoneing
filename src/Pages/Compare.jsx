import { Link } from "react-router-dom";
import { useCompare } from "../context/CompareContext";
import { useProducts } from "../context/ProductsContext";
import { formatPrice } from "../data/format";

const Compare = () => {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();
  const { products } = useProducts();

  // Lấy bản mới nhất theo id (dữ liệu có thể đã đổi trên Firestore)
  const items = compareItems
    .map((c) => products.find((p) => p.id === c.id) || c)
    .filter(Boolean);

  // Gộp tất cả nhãn thông số theo thứ tự xuất hiện
  const labels = [];
  items.forEach((it) =>
    Object.keys(it.specs || {}).forEach((l) => {
      if (!labels.includes(l)) labels.push(l);
    })
  );

  const rows = [
    { label: "Giá", values: items.map((i) => formatPrice(i.price)) },
    { label: "Hãng", values: items.map((i) => i.brand) },
    ...labels.map((l) => ({ label: l, values: items.map((i) => i.specs?.[l] ?? "—") })),
    {
      label: "Bảo hành",
      values: items.map((i) => (i.warranty ? `${i.warranty.months} tháng` : "—")),
    },
    {
      label: "Chính sách bảo hành",
      values: items.map((i) => i.warranty?.provider ?? "—"),
    },
  ];

  if (items.length === 0) {
    return (
      <div className="mt-48 mb-24 text-center flex flex-col gap-6 items-center">
        <h1 className="text-3xl">So sánh sản phẩm</h1>
        <p className="text-gray-500">
          Chưa có sản phẩm nào. Bấm “So sánh” trên thẻ sản phẩm để thêm tối đa 3 sản phẩm cùng loại.
        </p>
        <Link to="/san-pham" className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500">
          Xem sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-40 mb-24 mx-4 md:mx-16 flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl md:text-3xl">So sánh sản phẩm ({items.length})</h1>
        <button onClick={clearCompare} className="text-sm underline text-gray-600">
          Xóa tất cả
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-sm md:text-base">
          <thead>
            <tr>
              <th className="w-40 p-3 text-left"></th>
              {items.map((it) => (
                <th key={it.id} className="p-3 align-top text-center border-l border-gray-200">
                  <Link to={`/san-pham/${it.id}`} className="flex flex-col items-center gap-2">
                    <img src={it.imageSrc} alt={it.title} className="h-32 object-contain" />
                    <span className="font-semibold">{it.title}</span>
                  </Link>
                  <button
                    onClick={() => removeFromCompare(it.id)}
                    className="mt-2 text-xs text-red-500 underline"
                  >
                    Bỏ
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => {
              const differs = new Set(row.values).size > 1;
              return (
                <tr key={row.label} className={ri % 2 ? "" : "bg-zinc-100"}>
                  <td className="p-3 font-medium">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td
                      key={i}
                      className={`p-3 text-center border-l border-gray-200 ${
                        differs && items.length > 1 ? "font-semibold text-red-600" : ""
                      }`}
                    >
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-500">
        Các dòng màu đỏ là những thông số khác nhau giữa các sản phẩm.
      </p>
    </div>
  );
};

export default Compare;
