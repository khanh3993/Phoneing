// Kiểm tra dữ liệu đầu vào dùng chung cho các form.
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim());

// Mật khẩu: tối thiểu 8 ký tự, có chữ và số.
export const passwordError = (v) => {
  if (!v || v.length < 8) return "Mật khẩu tối thiểu 8 ký tự.";
  if (v.length > 64) return "Mật khẩu tối đa 64 ký tự.";
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "Mật khẩu cần có cả chữ và số.";
  return "";
};

export const isPhoneVN = (v) => /^(0|\+84)\d{9}$/.test((v || "").replace(/\s/g, ""));

// Loại bỏ ký tự điều khiển và cắt độ dài, tránh lưu dữ liệu rác.
// eslint-disable-next-line no-control-regex
export const cleanText = (v, max = 120) =>
  (v || "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, max);

// Chuyển mã lỗi Firebase Auth sang tiếng Việt (không tiết lộ tài khoản có tồn tại hay không khi đăng nhập).
export const authErrorMessage = (code) => {
  switch (code) {
    case "auth/email-already-in-use": return "Email này đã được đăng ký.";
    case "auth/invalid-email": return "Email không hợp lệ.";
    case "auth/weak-password": return "Mật khẩu quá yếu.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential": return "Email hoặc mật khẩu không đúng.";
    case "auth/too-many-requests": return "Thử quá nhiều lần, vui lòng đợi ít phút rồi thử lại.";
    case "auth/network-request-failed": return "Lỗi mạng, vui lòng kiểm tra kết nối.";
    case "auth/configuration-not-found": return "Chưa bật Authentication (Email/Password) trong Firebase.";
    case "auth/popup-closed-by-user": return "Bạn đã đóng cửa sổ đăng nhập.";
    default: return "Có lỗi xảy ra, vui lòng thử lại.";
  }
};
