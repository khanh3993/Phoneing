import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ACCESSORY_GROUP_NAME, MOBILE_ACCESSORIES } from "../../data/products";

const ILLUSTRATIONS = {
  powerbank: (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Chân chống */}
      <path d="M46 46 L56 62 L52 63 L43 48 Z" fill="#3B2435" />
      {/* Thân sạc dự phòng nghiêng */}
      <path
        d="M28 16 L52 12 C55 11.5 57 13.5 57 16.5 L49 58 C48.5 61 46 63 43 62.5 L21 57 C18.5 56.5 17 54 17.5 51 L24 20 C24.5 17.5 26 16.3 28 16 Z"
        fill="#58354C"
      />
      <path
        d="M52 12 C55 11.5 57 13.5 57 16.5 L49 58 C48.5 60.5 46.5 62.5 44 62.5 L51.5 16 C51.8 14 51.5 12.5 52 12 Z"
        fill="#3A1F30"
      />
      {/* Vòng sạc từ tính */}
      <ellipse
        cx="35"
        cy="36"
        rx="8"
        ry="11"
        transform="rotate(10 35 36)"
        stroke="#7D536E"
        strokeWidth="2"
      />
      {/* Cổng USB xanh */}
      <rect x="52" y="21" width="2.8" height="5" rx="1" fill="#38BDF8" />
      <rect x="50.8" y="29" width="2.8" height="5" rx="1" fill="#38BDF8" />
    </svg>
  ),
  "charger-cable": (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Chân cắm củ sạc */}
      <rect x="20" y="13" width="3" height="10" rx="1.5" fill="#9CA3AF" />
      <rect x="31" y="13" width="3" height="10" rx="1.5" fill="#9CA3AF" />
      {/* Thân củ sạc */}
      <rect
        x="14"
        y="22"
        width="26"
        height="34"
        rx="5"
        fill="#F9FAFB"
        stroke="#D1D5DB"
        strokeWidth="1.5"
      />
      <rect x="17" y="28" width="20" height="22" rx="3" fill="#F3F4F6" />
      <path d="M27 34 L24 40 H27.5 L26 45 L30 38.5 H26.8 L27 34 Z" fill="#D1D5DB" />
      {/* Dây cáp 1 */}
      <rect x="47" y="18" width="5" height="9" rx="1.2" fill="#E5E7EB" stroke="#D1D5DB" />
      <rect x="48.2" y="14" width="2.6" height="4" rx="0.6" fill="#9CA3AF" />
      <line x1="49.5" y1="27" x2="49.5" y2="65" stroke="#E5E7EB" strokeWidth="2.5" strokeLinecap="round" />
      {/* Dây cáp 2 */}
      <rect x="58" y="18" width="5" height="9" rx="1.2" fill="#E5E7EB" stroke="#D1D5DB" />
      <rect x="59.2" y="14" width="2.6" height="4" rx="0.6" fill="#9CA3AF" />
      <line x1="60.5" y1="27" x2="60.5" y2="65" stroke="#E5E7EB" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  case: (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Thân ốp lưng */}
      <rect x="24" y="11" width="32" height="58" rx="7" fill="#4A253B" stroke="#2D1423" strokeWidth="1.5" />
      {/* Cụm camera */}
      <rect x="27" y="14" width="14" height="15" rx="3.5" fill="#2A1220" stroke="#6E3B59" strokeWidth="1" />
      <circle cx="31" cy="18.5" r="2.5" fill="#111827" stroke="#6B7280" strokeWidth="0.8" />
      <circle cx="31" cy="24.8" r="2.5" fill="#111827" stroke="#6B7280" strokeWidth="0.8" />
      <circle cx="37" cy="21.5" r="2.5" fill="#111827" stroke="#6B7280" strokeWidth="0.8" />
      {/* Vòng MagSafe */}
      <circle cx="40" cy="43" r="9.5" stroke="#9D6B89" strokeWidth="2.2" strokeDasharray="3 1.5" />
      <line x1="40" y1="54.5" x2="40" y2="60" stroke="#9D6B89" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  "screen-protector": (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Tấm kính cường lực phía sau */}
      <rect
        x="21"
        y="13"
        width="27"
        height="52"
        rx="5.5"
        fill="#FFFFFF"
        fillOpacity="0.85"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      {/* Điện thoại màn hình xanh phía trước */}
      <rect x="30" y="16" width="28" height="53" rx="5.5" fill="#93C5FD" stroke="#334155" strokeWidth="1.6" />
      <path d="M31.5 28 C38 24, 48 34, 56.5 26 L56.5 67 L31.5 67 Z" fill="#BFDBFE" />
      <path d="M31.5 44 C40 39, 49 48, 56.5 42 L56.5 67 L31.5 67 Z" fill="#60A5FA" fillOpacity="0.65" />
      {/* Dynamic Island */}
      <rect x="40" y="19" width="8" height="2.4" rx="1.2" fill="#1E293B" />
      {/* Vệt sáng kính */}
      <line x1="25" y1="22" x2="31" y2="16" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  "mobile-utility": (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Giá đỡ điện thoại hợp kim */}
      <ellipse cx="28" cy="57" rx="13" ry="4.5" fill="#374151" />
      <path d="M26 56 L30 39 L34 39 L30 56 Z" fill="#4B5563" />
      <rect
        x="16"
        y="19"
        width="22"
        height="25"
        rx="3.5"
        transform="rotate(-8 16 19)"
        fill="#1F2937"
        stroke="#4B5563"
        strokeWidth="1.4"
      />
      <circle cx="28" cy="30" r="5" stroke="#9CA3AF" strokeWidth="1.5" />
      {/* Túi / hộp tiện ích & dây đeo bên cạnh */}
      <rect x="44" y="38" width="21" height="15" rx="6" fill="#E7D8C1" stroke="#C7B293" strokeWidth="1.3" />
      <line x1="46" y1="45" x2="63" y2="45" stroke="#B69D78" strokeWidth="1.2" />
      <path
        d="M45 54 C39 59, 55 64, 65 57"
        stroke="#C7B293"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  ),
  "camera-lens": (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Thân điện thoại nằm ngang / ngàm gắn */}
      <rect
        x="13"
        y="30"
        width="30"
        height="19"
        rx="3.5"
        transform="rotate(-12 13 30)"
        fill="#18181B"
        stroke="#3F3F46"
        strokeWidth="1.3"
      />
      {/* Ống kính Tele gắn ngoài */}
      <path d="M38 33 L64 38 L62 49 L36 43 Z" fill="#27272A" />
      <ellipse cx="63" cy="43.5" rx="3.5" ry="5.5" fill="#111827" stroke="#52525B" strokeWidth="1.3" />
      <ellipse cx="63.5" cy="43.5" rx="1.8" ry="3.2" fill="#38BDF8" fillOpacity="0.6" />
      {/* Vòng lấy nét trên ống kính */}
      <line x1="48" y1="35" x2="46.5" y2="45" stroke="#71717A" strokeWidth="1.5" />
      <line x1="55" y1="36.5" x2="53.5" y2="46.8" stroke="#71717A" strokeWidth="1.5" />
    </svg>
  ),
  "mini-fan": (
    <svg viewBox="0 0 80 80" className="w-16 h-16" fill="none">
      {/* Quạt cầm tay bên trái */}
      <rect x="20" y="34" width="9" height="28" rx="4.5" fill="#EDE4D3" stroke="#CBBBA0" strokeWidth="1.3" />
      <circle cx="24.5" cy="25" r="11" fill="#F5EFE4" stroke="#CBBBA0" strokeWidth="1.5" />
      <circle cx="24.5" cy="25" r="7.5" fill="#374151" />
      <circle cx="24.5" cy="25" r="3" fill="#D6C7AE" />
      <circle cx="24.5" cy="44" r="1.5" fill="#A8967A" />
      {/* Quạt để bàn mini bên phải */}
      <ellipse cx="52" cy="60" rx="11" ry="3.5" fill="#EDE4D3" stroke="#CBBBA0" strokeWidth="1.2" />
      <path d="M44 58 C42 50, 62 50, 60 58" stroke="#CBBBA0" strokeWidth="2" fill="none" />
      <circle cx="52" cy="43" r="12.5" fill="#F5EFE4" stroke="#CBBBA0" strokeWidth="1.5" />
      <circle cx="52" cy="43" r="9" fill="#1F2937" />
      <circle cx="52" cy="43" r="3.5" fill="#9CA3AF" />
    </svg>
  ),
};

const Badge = ({ text }) => (
  <span className="absolute -top-1 right-1 sm:right-2 bg-[#FCE8E8] text-[#E04F4F] text-[11px] font-semibold px-2 py-0.5 rounded-md leading-tight shadow-sm">
    {text}
  </span>
);

Badge.propTypes = { text: PropTypes.string.isRequired };

const MobileAccessories = ({ activeCategory = "", onSelect = null, compact = false }) => {
  return (
    <div className={compact ? "py-3" : "bg-white rounded-xl border border-gray-200 p-5 md:p-7 shadow-sm"}>
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg md:text-2xl font-bold text-zinc-900">
          {ACCESSORY_GROUP_NAME}
        </h3>
        {onSelect ? (
          <button
            type="button"
            onClick={() => onSelect(ACCESSORY_GROUP_NAME)}
            className={`text-sm font-medium hover:underline ${
              activeCategory === ACCESSORY_GROUP_NAME ? "text-red-600 font-semibold" : "text-red-500"
            }`}
          >
            Xem tất cả phụ kiện →
          </button>
        ) : (
          <Link
            to={`/san-pham?category=${encodeURIComponent(ACCESSORY_GROUP_NAME)}`}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-sm font-medium text-red-500 hover:underline"
          >
            Xem tất cả phụ kiện →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-y-6 gap-x-3 md:gap-x-5">
        {MOBILE_ACCESSORIES.map((item) => {
          const isActive = activeCategory === item.name;
          const cardCls = `group relative flex flex-col items-center text-center p-2.5 rounded-xl transition duration-200 ${
            isActive
              ? "bg-red-50 ring-2 ring-red-400"
              : "hover:bg-zinc-50 hover:-translate-y-1"
          }`;

          const inner = (
            <>
              {item.badge && <Badge text={item.badge} />}
              <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center mb-2 transition-transform duration-200 group-hover:scale-105">
                {ILLUSTRATIONS[item.key]}
              </div>
              <span
                title={item.name}
                className={`text-xs sm:text-sm leading-snug max-w-[115px] line-clamp-2 ${
                  isActive ? "font-semibold text-red-600" : "text-zinc-800 group-hover:text-red-600"
                }`}
              >
                {item.name}
              </span>
            </>
          );

          if (onSelect) {
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelect(item.name)}
                className={cardCls}
              >
                {inner}
              </button>
            );
          }

          return (
            <Link
              key={item.key}
              to={`/san-pham?category=${encodeURIComponent(item.name)}`}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className={cardCls}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

MobileAccessories.propTypes = {
  activeCategory: PropTypes.string,
  onSelect: PropTypes.func,
  compact: PropTypes.bool,
};

export default MobileAccessories;
