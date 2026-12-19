// Kết nối API thông số Điện thoại (chỉ áp dụng cho danh mục "Điện thoại"):
// 1. "catalog": Endpoint JSON chuẩn thông số GSMArena / NanoReview (2023–2026) tại /api/phones-catalog.json
// 2. "dummyjson": API công khai bên ngoài https://dummyjson.com/products/category/smartphones
// Cả hai nguồn đều đi qua bộ lọc chỉ giữ lại máy phân phối chính hãng, loại bỏ máy nội địa / khóa mạng.

const CATALOG_API_URL = "/api/phones-catalog.json";
const DUMMYJSON_SMARTPHONES_URL =
  "https://dummyjson.com/products/category/smartphones?limit=100";

const USD_TO_VND = 25000;

export const PHONE_API_SOURCES = [
  {
    key: "catalog",
    label: "Kho thông số chuẩn NanoReview / GSMArena (2023 – 2026)",
  },
  {
    key: "dummyjson",
    label: "DummyJSON Smartphones REST API",
  },
];

// Danh sách các thương hiệu điện thoại có phân phối chính hãng tại Việt Nam
const OFFICIAL_VN_BRANDS = new Set([
  "apple",
  "samsung",
  "xiaomi",
  "oppo",
  "vivo",
  "realme",
  "honor",
  "asus",
  "sony",
  "nokia",
  "tecno",
  "infinix",
  "nubia",
  "zte",
  "tcl",
]);

// Quy tắc nhận diện các phiên bản nội địa / khóa mạng không bán chính hãng tại VN
const DOMESTIC_ONLY_RULES = [
  {
    pattern: /\b(china|chinese|for china|china only|nội địa|cn version|rom china)\b/i,
    reason: "Bản nội địa Trung Quốc",
  },
  {
    pattern: /\b(india|indian|for india)\b/i,
    reason: "Bản nội địa Ấn Độ",
  },
  {
    pattern:
      /\b(docomo|softbank|au kddi|japan only|verizon|at&t|t-mobile|sprint|us cellular|carrier|locked)\b/i,
    reason: "Máy khóa mạng / nội địa Nhật - Mỹ",
  },
  {
    pattern: /\b(redmi\s*k\d+|xiaomi\s*civi)\b/i,
    reason: "Dòng Xiaomi Redmi K / Civi nội địa Trung Quốc",
  },
  {
    pattern: /\boppo\s+k\d+\b/i,
    reason: "Dòng OPPO K-series nội địa",
  },
  {
    pattern: /\boppo\s+(f19\s+pro\s+plus|find\s+x7\s+ultra)\b/i,
    reason: "Phiên bản OPPO chỉ bán nội địa",
  },
  {
    pattern: /^realme\s+x$/i,
    reason: "Bản Realme X nội địa TQ / Ấn Độ",
  },
  {
    pattern: /\b(realme\s+gt\s+neo\d*|realme\s+narzo)\b/i,
    reason: "Dòng Realme GT Neo / Narzo nội địa",
  },
  {
    pattern: /\b(iqoo|vivo\s+x21|vivo\s+t\d+)\b/i,
    reason: "Dòng Vivo / iQOO nội địa",
  },
  {
    pattern: /\bgalaxy\s+f\d+\b/i,
    reason: "Dòng Samsung Galaxy F nội địa Ấn Độ",
  },
];

// Bổ sung thông số cơ bản cho các mẫu máy cũ từ DummyJSON
const OFFICIAL_SPECS_ENRICHMENT = {
  "iphone 13 pro": {
    ram: 6,
    storage: 128,
    screen: "6.1 inch Super Retina XDR OLED, 120Hz",
    chip: "Apple A15 Bionic",
    camera: "12MP + 12MP + 12MP (Tele 3x, LiDAR)",
    frontCamera: "12MP TrueDepth",
    battery: "3095 mAh, sạc nhanh 20W, MagSafe",
    os: "iOS",
    colors: ["Xanh Sierra", "Xám Graphite", "Vàng Gold", "Bạc"],
  },
  "iphone x": {
    ram: 3,
    storage: 64,
    screen: "5.8 inch Super Retina OLED",
    chip: "Apple A11 Bionic",
    camera: "12MP + 12MP OIS kép",
    frontCamera: "7MP Face ID",
    battery: "2716 mAh, sạc nhanh 15W",
    os: "iOS",
    colors: ["Bạc", "Xám không gian"],
  },
  "iphone 6": {
    ram: 1,
    storage: 64,
    screen: "4.7 inch Retina IPS LCD",
    chip: "Apple A8",
    camera: "8MP f/2.2",
    frontCamera: "1.2MP FaceTime",
    battery: "1810 mAh",
    os: "iOS",
    colors: ["Vàng Gold", "Bạc", "Xám"],
  },
  "iphone 5s": {
    ram: 1,
    storage: 32,
    screen: "4.0 inch Retina IPS LCD",
    chip: "Apple A7 (64-bit)",
    camera: "8MP True Tone flash",
    frontCamera: "1.2MP",
    battery: "1560 mAh",
    os: "iOS",
    colors: ["Vàng Champagne", "Bạc", "Xám"],
  },
  "samsung galaxy s10": {
    ram: 8,
    storage: 128,
    screen: "6.1 inch Dynamic AMOLED 2K+",
    chip: "Exynos 9820 (Bản chính hãng VN)",
    camera: "12MP + 12MP Tele + 16MP Góc siêu rộng",
    frontCamera: "10MP Dual Pixel",
    battery: "3400 mAh, sạc nhanh 15W",
    os: "Android (One UI)",
    colors: ["Trắng Pha Lê", "Đen Ngân Hà", "Xanh Lục Bảo"],
  },
  "samsung galaxy s8": {
    ram: 4,
    storage: 64,
    screen: "5.8 inch Super AMOLED 2K+ vô cực",
    chip: "Exynos 8895 (Bản chính hãng VN)",
    camera: "12MP Dual Pixel OIS",
    frontCamera: "8MP AF",
    battery: "3000 mAh, sạc nhanh 15W",
    os: "Android",
    colors: ["Đen Huyền Bí", "Xanh San Hô", "Tím Khói"],
  },
  "samsung galaxy s7": {
    ram: 4,
    storage: 32,
    screen: "5.1 inch Super AMOLED 2K",
    chip: "Exynos 8890 (Bản chính hãng VN)",
    camera: "12MP f/1.7 Dual Pixel OIS",
    frontCamera: "5MP",
    battery: "3000 mAh, kháng nước IP68",
    os: "Android",
    colors: ["Đen Thạch Anh", "Vàng Ánh Kim", "Bạc Titan"],
  },
  "oppo a57": {
    ram: 4,
    storage: 64,
    screen: "6.56 inch IPS LCD HD+",
    chip: "MediaTek Helio G35",
    camera: "13MP + 2MP xóa phông",
    frontCamera: "8MP AI",
    battery: "5000 mAh, sạc nhanh SuperVOOC 33W",
    os: "Android (ColorOS)",
    colors: ["Xanh Mint", "Đen Glowing"],
  },
  "realme c35": {
    ram: 4,
    storage: 64,
    screen: "6.6 inch IPS LCD Full HD+",
    chip: "Unisoc Tiger T616",
    camera: "50MP AI + 2MP Macro + 0.3MP",
    frontCamera: "8MP",
    battery: "5000 mAh, sạc nhanh 18W",
    os: "Android (Realme UI)",
    colors: ["Xanh Huyền Ảo", "Đen Tuyền"],
  },
  "realme xt": {
    ram: 8,
    storage: 128,
    screen: "6.4 inch Super AMOLED Full HD+",
    chip: "Snapdragon 712",
    camera: "64MP + 8MP + 2MP + 2MP",
    frontCamera: "16MP",
    battery: "4000 mAh, sạc nhanh VOOC 20W",
    os: "Android (Realme UI)",
    colors: ["Trắng Ngọc Trai", "Xanh Tinh Vân"],
  },
  "vivo s1": {
    ram: 6,
    storage: 128,
    screen: "6.38 inch Super AMOLED Full HD+",
    chip: "MediaTek Helio P65",
    camera: "16MP + 8MP + 2MP",
    frontCamera: "32MP AI Selfie",
    battery: "4500 mAh, sạc kép siêu nhanh 18W",
    os: "Android (Funtouch OS)",
    colors: ["Xanh Ngọc Trai", "Đen Thạch Anh"],
  },
  "vivo v9": {
    ram: 4,
    storage: 64,
    screen: "6.3 inch IPS LCD Full HD+",
    chip: "Snapdragon 626",
    camera: "16MP + 5MP xóa phông",
    frontCamera: "24MP AI",
    battery: "3260 mAh",
    os: "Android (Funtouch OS)",
    colors: ["Đen Ngọc Trai", "Đỏ Ánh Kim"],
  },
};

const normalizeBrand = (brand = "") => {
  const clean = brand.trim();
  const low = clean.toLowerCase();
  if (low === "oppo") return "OPPO";
  if (low === "honor") return "HONOR";
  if (low === "asus") return "ASUS";
  if (low === "tecno") return "TECNO";
  return clean || "Khác";
};

const slugifyId = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const convertUsdToVnd = (usd) => {
  const raw = Math.max(1_500_000, Math.round((Number(usd) || 100) * USD_TO_VND));
  return Math.round(raw / 100_000) * 100_000 - 10_000;
};

const buildOfficialWarranty = (brand) => ({
  months: 12,
  provider: `Bảo hành chính hãng ${brand} Việt Nam`,
  policy: [
    `Bảo hành 12 tháng tại trung tâm bảo hành ủy quyền chính hãng ${brand} trên toàn quốc.`,
    "1 đổi 1 trong 30 ngày đầu nếu phát sinh lỗi phần cứng từ nhà sản xuất.",
    "Không áp dụng bảo hành cho trường hợp rơi vỡ, ngấm chất lỏng hoặc tự ý can thiệp phần cứng.",
    "Hỗ trợ cập nhật phần mềm và vệ sinh máy miễn phí trọn đời tại cửa hàng.",
  ],
});

// Kiểm tra một mẫu smartphone từ API có phải hàng phân phối chính hãng không
export const checkOfficialSmartphone = (rawItem) => {
  const title = (rawItem.title || "").trim();
  const brand = (rawItem.brand || "").trim().toLowerCase();
  const fullText = `${title} ${rawItem.market || ""} ${rawItem.description || ""} ${rawItem.details || ""} ${rawItem.sku || ""}`;

  if (brand && !OFFICIAL_VN_BRANDS.has(brand)) {
    return {
      official: false,
      reason: `Thương hiệu "${rawItem.brand}" không phân phối chính hãng tại VN`,
    };
  }

  for (const rule of DOMESTIC_ONLY_RULES) {
    if (rule.pattern.test(title) || rule.pattern.test(fullText)) {
      return { official: false, reason: rule.reason };
    }
  }

  return { official: true, reason: "Phân phối chính hãng" };
};

// Ánh xạ sản phẩm từ Kho chuẩn NanoReview / GSMArena (/api/phones-catalog.json)
const mapCatalogPhoneToProduct = (rawItem) => {
  const brand = normalizeBrand(rawItem.brand);
  const gallery = [rawItem.imageSrc, ...(rawItem.images || [])].filter(Boolean);
  return {
    id: rawItem.id || slugifyId(rawItem.title),
    externalId: rawItem.sku || rawItem.id,
    title: rawItem.title,
    brand,
    type: "Điện thoại",
    price: Number(rawItem.priceVnd) || 10_990_000,
    discount: rawItem.discount === "" ? "" : Number(rawItem.discount) || "",
    stock: Number(rawItem.stock) || 15,
    quantity: 0,
    stars: Number(rawItem.rating) || 5,
    rates: Number(rawItem.rates) || 50,
    ram: Number(rawItem.ram) || 8,
    storage: Number(rawItem.storage) || 256,
    imageSrc: gallery[0] || "",
    galleryImages: [...new Set(gallery)],
    colors: Array.isArray(rawItem.colors) ? rawItem.colors : ["Đen", "Trắng"],
    details: rawItem.details || "",
    specs: {
      ...(rawItem.specs || {}),
      ...(rawItem.sku ? { "Mã Model / SKU": rawItem.sku } : {}),
    },
    warranty: buildOfficialWarranty(brand),
  };
};

// Ánh xạ sản phẩm từ DummyJSON Smartphones API
export const mapDummyJsonPhoneToProduct = (rawItem) => {
  const brand = normalizeBrand(rawItem.brand);
  const key = (rawItem.title || "").trim().toLowerCase();
  const extra = OFFICIAL_SPECS_ENRICHMENT[key] || {};
  const galleryImages = [
    ...(Array.isArray(rawItem.images) ? rawItem.images : []),
    rawItem.thumbnail,
  ].filter(Boolean);
  const uniqueGallery = [...new Set(galleryImages)];

  const ram = extra.ram ?? 8;
  const storage = extra.storage ?? 128;
  const title =
    extra.storage && !/\d+\s*(gb|tb)/i.test(rawItem.title)
      ? `${rawItem.title} ${storage}GB Chính hãng`
      : rawItem.title;

  const specs = {
    "Phân phối": "Chính hãng phân phối tại Việt Nam",
    ...(extra.screen ? { "Màn hình": extra.screen } : {}),
    ...(extra.chip ? { "Chip xử lý": extra.chip } : {}),
    RAM: `${ram} GB`,
    "Bộ nhớ trong": `${storage} GB`,
    ...(extra.camera ? { "Camera sau": extra.camera } : {}),
    ...(extra.frontCamera ? { "Camera trước": extra.frontCamera } : {}),
    ...(extra.battery ? { "Pin & Sạc": extra.battery } : {}),
    ...(extra.os ? { "Hệ điều hành": extra.os } : {}),
    ...(rawItem.sku ? { "Mã SKU": rawItem.sku } : {}),
  };

  const discount = rawItem.discountPercentage
    ? Math.min(35, Math.max(0, Math.round(rawItem.discountPercentage)))
    : "";

  return {
    id: `dj-${slugifyId(rawItem.title)}`,
    externalId: rawItem.id,
    title,
    brand,
    type: "Điện thoại",
    price: convertUsdToVnd(rawItem.price),
    discount: discount || "",
    stock: Number(rawItem.stock) || 15,
    quantity: 0,
    stars: Math.min(5, Math.max(4, Math.round(rawItem.rating || 4.5))),
    rates: Array.isArray(rawItem.reviews) ? rawItem.reviews.length * 12 : 24,
    ram,
    storage,
    imageSrc: uniqueGallery[0] || "",
    galleryImages: uniqueGallery,
    colors: extra.colors || ["Đen", "Bạc", "Xanh"],
    details: `${rawItem.description || ""} Sản phẩm điện thoại ${brand} phân phối chính hãng, đầy đủ phụ kiện tiêu chuẩn.`.trim(),
    specs,
    warranty: buildOfficialWarranty(brand),
  };
};

// Lấy danh sách điện thoại từ nguồn API được chọn và lọc chỉ giữ lại máy chính hãng
export const fetchOfficialPhonesFromApi = async (keyword = "", source = "catalog") => {
  const url = source === "dummyjson" ? DUMMYJSON_SMARTPHONES_URL : CATALOG_API_URL;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Không gọi được API nguồn "${source}" (HTTP ${res.status}).`);
  }
  const json = await res.json();
  const items = Array.isArray(json.products) ? json.products : [];

  const officialPhones = [];
  const skippedDomestic = [];

  for (const item of items) {
    if (source === "dummyjson" && item.category !== "smartphones") continue;
    const check = checkOfficialSmartphone(item);
    if (!check.official) {
      skippedDomestic.push({
        id: item.id,
        title: item.title,
        brand: normalizeBrand(item.brand),
        reason: check.reason,
      });
      continue;
    }
    officialPhones.push(
      source === "dummyjson"
        ? mapDummyJsonPhoneToProduct(item)
        : mapCatalogPhoneToProduct(item)
    );
  }

  const term = keyword.trim().toLowerCase();
  const filteredOfficial = term
    ? officialPhones.filter((p) => {
        const specStr = Object.values(p.specs || {}).join(" ");
        return `${p.title} ${p.brand} ${p.details} ${specStr}`
          .toLowerCase()
          .includes(term);
      })
    : officialPhones;

  return {
    phones: filteredOfficial,
    totalOfficial: officialPhones.length,
    skippedDomestic,
  };
};

export const fetchOfficialPhonesFromDummyJson = (keyword = "") =>
  fetchOfficialPhonesFromApi(keyword, "dummyjson");
