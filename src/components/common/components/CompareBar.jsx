import { Link, useLocation } from "react-router-dom";
import { useCompare, MAX_COMPARE } from "../../../context/CompareContext";

// Thanh nổi ở cuối màn hình khi đang có sản phẩm được chọn để so sánh
const CompareBar = () => {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();
  const { pathname } = useLocation();
  if (compareItems.length === 0 || pathname === "/so-sanh") return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-300 shadow-lg px-4 py-3 flex items-center gap-4 flex-wrap">
      <span className="text-sm font-semibold">
        So sánh ({compareItems.length}/{MAX_COMPARE})
      </span>
      <div className="flex gap-3 flex-1 overflow-x-auto">
        {compareItems.map((it) => (
          <div key={it.id} className="flex items-center gap-2 border rounded px-2 py-1 text-xs">
            <img src={it.imageSrc} alt="" className="h-8 w-8 object-contain" />
            <span className="max-w-[140px] truncate">{it.title}</span>
            <button onClick={() => removeFromCompare(it.id)} aria-label="Bỏ" className="text-red-500">×</button>
          </div>
        ))}
      </div>
      <button onClick={clearCompare} className="text-xs underline text-gray-600">Xóa</button>
      <Link
        to="/so-sanh"
        className={`px-6 py-2 rounded text-sm text-white ${
          compareItems.length < 2 ? "bg-gray-400 pointer-events-none" : "bg-red-600 hover:bg-red-500"
        }`}
      >
        So sánh ngay
      </Link>
    </div>
  );
};

export default CompareBar;
