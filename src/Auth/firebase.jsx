// firebase.jsx
/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
import { createContext, useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Cấu hình đọc từ file .env (xem .env.example). Khóa web của Firebase không
// phải bí mật, nhưng dữ liệu được bảo vệ bằng Firestore Security Rules
// (xem firestore.rules).
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey);

let app;
let auth;
let firestore;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    firestore = getFirestore(app);
  } catch (error) {
    console.error("Error initializing Firebase:", error);
  }
} else {
  console.warn(
    "Chưa cấu hình Firebase (.env). Website chạy với dữ liệu mẫu cục bộ."
  );
}

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState("");
  const [loading, setLoading] = useState(true);
  // Vai trò lấy từ users/{uid}.role ("admin" hoặc "customer"). Chỉ dùng để
  // ẩn/hiện giao diện; quyền thật được kiểm soát bởi firestore.rules.
  const [role, setRole] = useState(null);
  const [roleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!currentUser || !firestore) {
      setRole(null);
      return;
    }
    let cancelled = false;
    setRoleLoading(true);
    getDoc(doc(firestore, "users", currentUser.uid))
      .then((snap) => !cancelled && setRole(snap.exists() ? snap.data().role || "customer" : "customer"))
      .catch(() => !cancelled && setRole("customer"))
      .finally(() => !cancelled && setRoleLoading(false));
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  return (
    <AuthContext.Provider
      value={{ currentUser, setCurrentUser, role, roleLoading, isAdmin: role === "admin" }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export { auth, firestore, AuthContext };
