import { useEffect, useState } from "react";
import RelatedItems from "../components/Product/RelatedItems";
import ActiveLastBreadcrumb from "../components/common/components/Link";
import RedButton from "../components/common/components/RedButton";
import WishlistIcon from "../components/common/components/WishlistIcon";
import RatingComp from "../components/common/components/Rating";
import { useCart } from "../context/CartContext";
import { useProducts } from "../context/ProductsContext";
import { useCompare } from "../context/CompareContext";
import { formatPrice, originalPrice } from "../data/format";
import { Link, useParams } from "react-router-dom";
import { setMeta } from "../components/common/components/Seo";
import { motion, AnimatePresence } from "framer-motion";
import NotFound from "./NotFound";

const TABS = [
  { key: "specs", label: "Thông số kỹ thuật" },
  { key: "warranty", label: "Chính sách bảo hành" },
];

const Product = () => {
  const { id } = useParams();
  const { products } = useProducts();
  const { handleIncrease, handleDecrease } = useCart();
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();

  const selectedProduct = products.find((item) => item.id === id);

  const [quantity, setQuantity] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [tab, setTab] = useState("specs");
  const [isImageFullScreen, setIsImageFullScreen] = useState(false);
  const [compareMsg, setCompareMsg] = useState("");

  useEffect(() => {
    if (selectedProduct) {
      const stored = JSON.parse(localStorage.getItem("cartItems") || "[]").find(
        (i) => i.id === selectedProduct.id
      );
      selectedProduct.quantity = stored ? stored.quantity : 0;
      setQuantity(selectedProduct.quantity);
      setSelectedColor(selectedProduct.colors?.[0] || "");
      setTab("specs");
      const price = Math.round(
        selectedProduct.price * (1 - (selectedProduct.discount || 0) / 100)
      );
      setMeta({
        title: selectedProduct.title,
        description: `${selectedProduct.details || ""} Bảo hành ${selectedProduct.warranty?.months ?? 12} tháng, giá từ ${price.toLocaleString("vi-VN")}₫.`.trim(),
        image: selectedProduct.imageSrc,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Product",
          name: selectedProduct.title,
          brand: { "@type": "Brand", name: selectedProduct.brand },
          image: selectedProduct.imageSrc?.startsWith("http")
            ? selectedProduct.imageSrc
            : window.location.origin + selectedProduct.imageSrc,
          description: selectedProduct.details,
          offers: {
            "@type": "Offer",
            priceCurrency: "VND",
            price,
            availability:
              selectedProduct.stock === 0
                ? "https://schema.org/OutOfStock"
                : "https://schema.org/InStock",
          },
        },
      });
    }
  }, [selectedProduct?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!selectedProduct) return <NotFound />;

  const inCompare = isInCompare(selectedProduct.id);
  const handleCompare = () => {
    if (inCompare) {
      removeFromCompare(selectedProduct.id);
      setCompareMsg("");
    } else {
      const r = addToCompare(selectedProduct);
      setCompareMsg(r.ok ? "" : r.reason);
    }
  };

  const handleDecreaseFunc = () => {
    handleDecrease(selectedProduct);
    setQuantity(selectedProduct.quantity);
  };
  const handleIncreaseFunc = () => {
    handleIncrease(selectedProduct);
    setQuantity(selectedProduct.quantity);
  };

  const stars = [...Array(5)].map((_, i) => (
    <svg key={i} width="16" height="15" viewBox="0 0 16 15" fill={i < selectedProduct.stars ? "#FFAD33" : "#D1D5DB"}>
      <path d="M14.673 7.17173C15.7437 6.36184 15.1709 4.65517 13.8284 4.65517H11.3992C10.7853 4.65517 10.243 4.25521 10.0617 3.66868L9.33754 1.32637C8.9309 0.0110567 7.0691 0.0110564 6.66246 1.32637L5.93832 3.66868C5.75699 4.25521 5.21469 4.65517 4.60078 4.65517H2.12961C0.791419 4.65517 0.215919 6.35274 1.27822 7.16654L3.39469 8.78792C3.85885 9.1435 4.05314 9.75008 3.88196 10.3092L3.11296 12.8207C2.71416 14.1232 4.22167 15.1704 5.30301 14.342L7.14861 12.9281C7.65097 12.5432 8.34903 12.5432 8.85139 12.9281L10.6807 14.3295C11.7636 15.159 13.2725 14.1079 12.8696 12.8046L12.09 10.2827C11.9159 9.71975 12.113 9.10809 12.5829 8.75263L14.673 7.17173Z" />
    </svg>
  ));

  const outOfStock = selectedProduct.stock === 0;
  const specEntries = Object.entries(selectedProduct.specs || {});
  const warranty = selectedProduct.warranty;

  return (
    <div className="flex flex-col mx-4 md:mx-32 mt-48">
      <div className="mx-auto flex flex-col gap-10 w-full max-w-screen-xl">
        <ActiveLastBreadcrumb
          path={`Trang chủ/${selectedProduct.type}/${selectedProduct.title}`}
        />
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          <motion.div
            role="button"
            className="relative flex items-center justify-center bg-zinc-100 w-full rounded p-8 lg:h-[500px] lg:w-[500px] shrink-0"
            onClick={() => setIsImageFullScreen(true)}
          >
            <img
              src={selectedProduct.imageSrc}
              alt={selectedProduct.title}
              className="transition-transform duration-300 hover:scale-105 w-full max-h-full object-contain"
            />
          </motion.div>

          <div className="flex gap-5 flex-col flex-1 min-w-0">
            <div className="flex gap-4 flex-col">
              <span className="text-sm text-gray-500">{selectedProduct.brand}</span>
              <h1 className="text-xl md:text-2xl font-bold">{selectedProduct.title}</h1>
              <div className="flex text-gray-500 text-sm gap-2 items-center">
                {stars}
                <span>
                  ({selectedProduct.rates} đánh giá) <span className="mx-2">|</span>
                  <span className={outOfStock ? "text-red-500" : "text-green"}>
                    {outOfStock ? "Hết hàng" : `Còn hàng (${selectedProduct.stock ?? "—"})`}
                  </span>
                </span>
              </div>
              <div className="flex gap-4 items-baseline flex-wrap">
                <p className="text-red-500 text-2xl font-semibold">
                  {formatPrice(selectedProduct.price)}
                </p>
                {selectedProduct.discount && (
                  <>
                    <span className="text-gray-400 line-through">
                      {formatPrice(originalPrice(selectedProduct.price, selectedProduct.discount))}
                    </span>
                    <span className="text-xs bg-red-500 text-white rounded px-2 py-1">
                      -{selectedProduct.discount}%
                    </span>
                  </>
                )}
                <RatingComp text="Đánh giá" item={selectedProduct} />
              </div>
              <p className="text-gray-800 text-sm">{selectedProduct.details}</p>
            </div>
            <hr className="border-gray-300" />

            {selectedProduct.colors?.length > 0 && (
              <div className="flex gap-3 items-center flex-wrap">
                <span className="text-lg">Màu sắc:</span>
                {selectedProduct.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`border-2 px-3 py-1 rounded text-sm ${
                      selectedColor === c
                        ? "bg-red-500 text-white border-red-500"
                        : "border-gray-400 hover:bg-red-100"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-4 flex-wrap items-center">
              <div className="border-2 w-[160px] border-gray-400 rounded text-xl font-semibold flex justify-between items-center">
                <button onClick={handleDecreaseFunc} className="border-r-2 hover:bg-red-500 hover:text-white border-gray-400 rounded px-4 py-2">−</button>
                {quantity}
                <button onClick={handleIncreaseFunc} disabled={outOfStock} className="border-l-2 hover:bg-red-500 hover:text-white border-gray-400 rounded px-4 py-2">+</button>
              </div>
              {quantity === 0 ? (
                <RedButton name="Mua ngay" disabled={true} />
              ) : (
                <Link to="/thanh-toan">
                  <RedButton name="Mua ngay" />
                </Link>
              )}
              <WishlistIcon selectedProduct={selectedProduct} />
              <button
                onClick={handleCompare}
                className={`border-2 rounded px-4 py-2 text-sm ${
                  inCompare ? "bg-red-500 text-white border-red-500" : "border-gray-400 hover:bg-gray-100"
                }`}
              >
                {inCompare ? "Bỏ khỏi so sánh" : "Thêm vào so sánh"}
              </button>
            </div>
            {compareMsg && <p className="text-sm text-red-500">{compareMsg}</p>}
            {warranty && (
              <div className="border border-gray-300 rounded p-4 text-sm flex flex-col gap-1">
                <span className="font-semibold">Bảo hành {warranty.months} tháng</span>
                <span className="text-gray-600">{warranty.provider}</span>
              </div>
            )}
          </div>
        </div>

        {/* Thông số kỹ thuật & chính sách bảo hành */}
        <div>
          <div className="flex gap-6 border-b border-gray-300">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`pb-3 text-lg ${
                  tab === t.key ? "border-b-2 border-red-500 font-semibold" : "text-gray-500"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {tab === "specs" ? (
            <table className="w-full mt-4 text-sm md:text-base">
              <tbody>
                {specEntries.map(([label, value], i) => (
                  <tr key={label} className={i % 2 ? "" : "bg-zinc-100"}>
                    <td className="py-3 px-4 w-1/3 font-medium">{label}</td>
                    <td className="py-3 px-4">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : warranty ? (
            <ul className="mt-4 list-disc pl-6 flex flex-col gap-2">
              {warranty.policy.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-gray-500">Chưa có thông tin bảo hành.</p>
          )}
        </div>

        <RelatedItems selectedProduct={selectedProduct} />
      </div>

      <AnimatePresence>
        {isImageFullScreen && (
          <motion.div
            className="backdrop-blur-sm fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
            onClick={() => setIsImageFullScreen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.img
              src={selectedProduct.imageSrc}
              alt={selectedProduct.title}
              className="w-full h-auto max-h-[50vh] md:max-w-[50vw] object-contain"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Product;
