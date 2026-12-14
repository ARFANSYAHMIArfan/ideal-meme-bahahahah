// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// =========================================================================
// [RUANG ISIAN 1] TAMPAL KONFIGURASI PROJEK FIREBASE ANDA DI BAWAH
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAUid88eWy7oWeqHKlKByRkLL3Kpwxjwds",
  authDomain: "locked-in-spm-2027-110101.firebaseapp.com"",
  projectId: "locked-in-spm-2027-110101",
  storageBucket: "locked-in-spm-2027-110101.firebasestorage.app",
  messagingSenderId: "397815817999",
  appId: "1:397815817999:web:1c72251f62064b589cc07a",
  measurementId: "G-SXBCF4B0PY"
};

// =========================================================================
// [RUANG ISIAN 2] TAMPAL PAUTAN CLOUDFLARE R2 ANDA DI BAWAH
// =========================================================================
// 1. Domain awam R2 (tanpa slash '/' di hujung), cth: "https://pub-12345abcde.r2.dev" atau "https://cdn.domainanda.com"
export const R2_PUBLIC_URL = "https://pub-163c450fab9f4e498db7ded230905aea.r2.dev";

// 2. URL Cloudflare Worker untuk muat naik & padam PDF (tanpa slash '/' di hujung), cth: "https://r2-upload.akaunanda.workers.dev"
export const R2_WORKER_URL = "https://582f56f4b43ffae6cd39f32868762050.r2.cloudflarestorage.com";

// =========================================================================
// INISIALISASI FIREBASE (JANGAN UBAH BAHAGIAN INI)
// =========================================================================
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Fungsi pembantu untuk membina URL penuh fail PDF daripada R2
export function getR2FileUrl(filePath) {
  if (!filePath) return "";
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) return filePath;
  const cleanBase = R2_PUBLIC_URL.replace(/\/+$/, "");
  const cleanPath = filePath.replace(/^\/+/, "");
  return `${cleanBase}/${cleanPath}`;
}
