import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Snackbar } from "@mui/material";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import ActiveLastBreadcrumb from "../components/common/components/Link";
import { AuthContext, auth, firestore, isFirebaseConfigured } from "../Auth/firebase";
import {
  authErrorMessage,
  cleanText,
  isEmail,
  passwordError,
} from "../data/validators";
import i18n from "../components/common/components/LangConfig";

const inputCls =
  "rounded bg-gray-100 px-4 py-3 text-gray-800 placeholder-gray-400 text-sm md:text-base border border-transparent outline-none focus:border-gray-300 focus:bg-white transition";

const Account = () => {
  const { currentUser, isAdmin } = useContext(AuthContext) || {};
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    const user = auth?.currentUser || currentUser;
    if (!user || !firestore) return;
    try {
      const snap = await getDoc(doc(firestore, "users", user.uid));
      if (snap.exists()) {
        const data = snap.data();
        setFirstName(data.firstName || "");
        setLastName(data.lastName || "");
        setEmail(data.email || user.email || "");
        setAddress(data.address || "");
      } else {
        setEmail(user.email || "");
      }
    } catch (err) {
      console.error("Không tải được thông tin tài khoản:", err);
    }
  }, [currentUser]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const notify = (errText, okText = "") => {
    setError(errText);
    setMessage(okText);
    setOpen(true);
  };

  const handleSaveChanges = async (e) => {
    if (e) e.preventDefault();
    const user = auth?.currentUser;
    if (!user || !firestore) {
      return notify("Vui lòng đăng nhập để cập nhật tài khoản.");
    }
    if (!isEmail(email)) {
      return notify("Email không hợp lệ.");
    }

    const wantsPasswordChange = Boolean(
      currentPassword || newPassword || confirmPassword
    );

    if (wantsPasswordChange) {
      const hasPasswordProvider = user.providerData?.some(
        (p) => p.providerId === "password"
      );
      if (!hasPasswordProvider) {
        return notify(
          "Tài khoản đăng nhập bằng Google không sử dụng mật khẩu riêng trên hệ thống."
        );
      }
      if (!currentPassword) {
        return notify("Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.");
      }
      const pwErr = passwordError(newPassword);
      if (pwErr) {
        return notify(pwErr);
      }
      if (newPassword !== confirmPassword) {
        return notify("Xác nhận mật khẩu mới không khớp.");
      }
    }

    setSaving(true);
    try {
      if (wantsPasswordChange) {
        const credential = EmailAuthProvider.credential(
          user.email,
          currentPassword
        );
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
      }

      await setDoc(
        doc(firestore, "users", user.uid),
        {
          firstName: cleanText(firstName, 40),
          lastName: cleanText(lastName, 40),
          email: email.trim(),
          address: cleanText(address, 200),
        },
        { merge: true }
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      notify(
        null,
        wantsPasswordChange
          ? "Đã cập nhật hồ sơ và đổi mật khẩu thành công!"
          : i18n.t("accountPage.setMassage")
      );
    } catch (err) {
      if (
        err?.code === "auth/wrong-password" ||
        err?.code === "auth/invalid-credential"
      ) {
        notify("Mật khẩu hiện tại không chính xác.");
      } else if (err?.code?.startsWith("auth/")) {
        notify(authErrorMessage(err.code));
      } else {
        notify("Không lưu được thông tin, vui lòng thử lại.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleResetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    loadProfile();
  };

  if (isFirebaseConfigured && !currentUser) {
    return (
      <div className="mt-48 mb-24 text-center flex flex-col gap-4 items-center px-4">
        <h1 className="text-2xl font-medium">{i18n.t("accountPage.myAccount")}</h1>
        <p className="text-gray-500">
          Vui lòng đăng nhập để xem và cập nhật thông tin tài khoản.
        </p>
        <Link
          to="/dang-nhap"
          className="bg-red-600 text-white px-8 py-3 rounded hover:bg-red-500"
        >
          {i18n.t("loginPage.login")}
        </Link>
      </div>
    );
  }

  const displayName =
    [lastName, firstName].filter(Boolean).join(" ") ||
    currentUser?.email ||
    "Khách";

  return (
    <div className="max-w-screen-xl mx-auto flex flex-col px-4 mt-40 md:mt-48 mb-20 gap-12">
      <div className="flex justify-between flex-col gap-4 md:flex-row md:items-center">
        <ActiveLastBreadcrumb
          path={`${i18n.t("accountPage.home")}/${i18n.t("accountPage.myAccount")}`}
        />
        <h1 className="text-sm">
          {i18n.t("accountPage.welcome")}{" "}
          <span className="text-red-600 font-medium">{displayName}</span>
        </h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 xl:gap-24">
        <nav className="flex flex-col gap-4 text-gray-500 lg:w-56 shrink-0">
          <h2 className="text-black text-sm md:text-base font-medium">
            {i18n.t("accountPage.ManageMyAccount")}
          </h2>
          <ul className="flex flex-col gap-1">
            <li className="px-4 py-1.5">
              <Link
                to="/tai-khoan"
                className="text-red-600 font-medium hover:underline underline-offset-8"
              >
                {i18n.t("accountPage.myProfile")}
              </Link>
            </li>
            <li className="px-4 py-1.5">
              <Link
                to="/don-hang"
                className="hover:text-black hover:underline underline-offset-8"
              >
                {i18n.t("accountPage.myOrders")}
              </Link>
            </li>
            <li className="px-4 py-1.5">
              <Link
                to="/yeu-thich"
                className="hover:text-black hover:underline underline-offset-8"
              >
                {i18n.t("accountPage.myWishlist")}
              </Link>
            </li>
            {isAdmin && (
              <li className="px-4 py-1.5 mt-2">
                <Link
                  to="/admin"
                  className="inline-block bg-black text-white text-xs font-medium px-3 py-2 rounded hover:bg-zinc-800"
                >
                  ⚙ Trang Quản trị (Admin)
                </Link>
              </li>
            )}
          </ul>
        </nav>

        <form
          onSubmit={handleSaveChanges}
          className="shadow border border-gray-100 flex-1 flex flex-col py-8 md:py-10 px-5 md:px-12 rounded-lg bg-white"
        >
          <div className="flex flex-col gap-6">
            <span className="text-xl font-medium text-red-600">
              {i18n.t("accountPage.editYourProfile")}
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="flex flex-col gap-2">
                <span className="text-sm md:text-base">
                  {i18n.t("accountPage.lastName")}
                </span>
                <input
                  type="text"
                  value={lastName}
                  placeholder={i18n.t("accountPage.yourLastName")}
                  onChange={(e) => setLastName(e.target.value)}
                  className={inputCls}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm md:text-base">
                  {i18n.t("accountPage.firstName")}
                </span>
                <input
                  type="text"
                  value={firstName}
                  placeholder={i18n.t("accountPage.yourFirstName")}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={inputCls}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm md:text-base">
                  {i18n.t("accountPage.email")}
                </span>
                <input
                  type="email"
                  value={email}
                  placeholder={i18n.t("accountPage.yourEmail")}
                  required
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-sm md:text-base">
                  {i18n.t("accountPage.address")}
                </span>
                <input
                  type="text"
                  value={address}
                  placeholder={i18n.t("accountPage.yourAddress")}
                  onChange={(e) => setAddress(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>

            <div className="flex flex-col gap-4 pt-2">
              <div className="flex flex-col">
                <span className="text-sm md:text-base font-medium">
                  {i18n.t("accountPage.passwordChanges")}
                </span>
                <span className="text-xs text-gray-400">
                  Để trống phần này nếu bạn chỉ muốn cập nhật thông tin hồ sơ.
                </span>
              </div>
              <input
                type="password"
                value={currentPassword}
                placeholder={i18n.t("accountPage.currentPassword")}
                autoComplete="current-password"
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputCls}
              />
              <input
                type="password"
                value={newPassword}
                placeholder={`${i18n.t("accountPage.newPassword")} (tối thiểu 8 ký tự, gồm chữ và số)`}
                autoComplete="new-password"
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputCls}
              />
              <input
                type="password"
                value={confirmPassword}
                placeholder={i18n.t("accountPage.confirmPassword")}
                autoComplete="new-password"
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="ml-auto flex items-center gap-6 text-sm md:text-base pt-2">
              <button
                type="button"
                onClick={handleResetForm}
                className="hover:underline underline-offset-4 text-gray-600"
              >
                {i18n.t("accountPage.cancel")}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-red-600 text-white px-6 md:px-10 py-3 rounded hover:bg-red-500 disabled:opacity-50 transition"
              >
                {saving ? "Đang lưu..." : i18n.t("accountPage.saveChanges")}
              </button>
            </div>
          </div>
        </form>
      </div>

      <Snackbar
        open={open}
        autoHideDuration={5000}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setOpen(false)}
          severity={error ? "error" : "success"}
          sx={{ width: "100%" }}
        >
          {error || message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Account;
