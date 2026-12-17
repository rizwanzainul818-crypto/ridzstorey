
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
    getFirestore,
    doc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// ===== FIREBASE =====

const firebaseConfig = {
    apiKey: "AIzaSyBY3AXG0QC608MegImxO3yQuoPohCh_OxA",
    authDomain: "ridz-central.firebaseapp.com",
    projectId: "ridz-central",
    storageBucket: "ridz-central.firebasestorage.app",
    messagingSenderId: "1081939763195",
    appId: "1:1081939763195:web:8f1d118a57dcab51daf55e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ===== DASHBOARD PROFILE =====

const photoInput = document.getElementById("dashboardPhotoInput");
const photo = document.getElementById("dashboardPhoto");
const initial = document.getElementById("dashboardInitial");
const nameInput = document.getElementById("dashboardName");
const saveButton = document.getElementById("saveProfile");

const savedPhoto = localStorage.getItem("ridzStoreyProfile");
const savedName = localStorage.getItem("ridzStoreyName");

function showPhoto(src) {
    if (src) {
        photo.src = src;
        photo.hidden = false;
        initial.hidden = true;
    } else {
        photo.hidden = true;
        initial.hidden = false;
    }
}

if (savedPhoto) showPhoto(savedPhoto);
if (savedName) nameInput.value = savedName;

photoInput.addEventListener("change", function () {
    const file = this.files[0];

    if (!file || !file.type.startsWith("image/")) return;

    const reader = new FileReader();

    reader.onload = function () {
        showPhoto(reader.result);

        try {
            localStorage.setItem("ridzStoreyProfile", reader.result);
        } catch (error) {
            alert("Ukuran foto terlalu besar. Coba foto yang lebih kecil.");
        }
    };

    reader.readAsDataURL(file);
});

saveButton.addEventListener("click", function () {
    const name = nameInput.value.trim();

    if (!name) {
        alert("Nama pengguna tidak boleh kosong!");
        return;
    }

    localStorage.setItem("ridzStoreyName", name);
    alert("Profil berhasil disimpan!");
});

// ===== ORDER HISTORY FIREBASE =====

const orderList = document.getElementById("orderList");
const ORDER_STORAGE_KEY = "ridzStoreyOrderIds";

let customerOrders = [];

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function formatOrderDate(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") {
        return "Menunggu data tanggal";
    }

    return timestamp.toDate().toLocaleString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function renderOrders() {
    if (!orderList) return;

    if (customerOrders.length === 0) {
        orderList.innerHTML = `
            <div class="empty-orders">
                <span class="empty-icon">▤</span>
                <h3>Belum Ada Pesanan</h3>
                <p>Pesanan kamu akan muncul di sini.</p>
            </div>
        `;
        return;
    }

    const sortedOrders = [...customerOrders].sort((a, b) => {
        const dateA = a.date?.toMillis?.() || 0;
        const dateB = b.date?.toMillis?.() || 0;
        return dateB - dateA;
    });

    orderList.innerHTML = sortedOrders.map(order => `
        <div class="order-item">
            <h3>${escapeHTML(order.product || "Produk")}</h3>
            <p>Paket: ${escapeHTML(order.package || "-")}</p>
            <p>Tanggal: ${escapeHTML(formatOrderDate(order.date))}</p>
            <p>Harga: ${escapeHTML(order.price || "-")}</p>
            <span class="order-status">
                ${escapeHTML(order.status || "Diproses")}
            </span>
        </div>
    `).join("");
}

function loadCustomerOrders() {
    const savedIds = JSON.parse(
        localStorage.getItem(ORDER_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(savedIds) || savedIds.length === 0) {
        renderOrders();
        return;
    }

    const uniqueIds = [...new Set(
        savedIds.filter(id => typeof id === "string")
    )];

    uniqueIds.forEach(orderId => {
        onSnapshot(
            doc(db, "orders", orderId),
            snapshot => {
                customerOrders = customerOrders.filter(
                    order => order.id !== orderId
                );

                if (snapshot.exists()) {
                    customerOrders.push({
                        id: snapshot.id,
                        ...snapshot.data()
                    });
                }

                renderOrders();
            },
            error => {
                console.error(
                    "Gagal memuat pesanan:",
                    orderId,
                    error
                );
            }
        );
    });
}

loadCustomerOrders();
/* =========================
   THEME SETTINGS
========================= */

const openThemeSettings = document.getElementById("openThemeSettings");
const themePopup = document.getElementById("themePopup");
const themeOptions = document.querySelectorAll(".theme-option");

// Terapkan tema yang tersimpan
function applyTheme(theme) {
    document.body.classList.toggle("dark-theme", theme === "dark");

    localStorage.setItem("ridzStoreyTheme", theme);
}

// Terapkan tema saat halaman dibuka
const savedTheme = localStorage.getItem("ridzStoreyTheme") || "light";
applyTheme(savedTheme);

// Buka dan tutup popup
if (openThemeSettings && themePopup) {
    openThemeSettings.addEventListener("click", () => {
        themePopup.hidden = !themePopup.hidden;
    });
}

// Pilih tema
themeOptions.forEach(button => {
    button.addEventListener("click", () => {
        const selectedTheme = button.dataset.theme;

        applyTheme(selectedTheme);
        themePopup.hidden = true;
    });
});
/* =================================
   PROFILE BANNER SETTINGS
================================= */

const bannerImagePicker = document.getElementById("profileBannerImage");
const bannerVideoPicker = document.getElementById("profileBannerVideo");

const previewImage = document.getElementById("bannerPreviewImage");
const previewVideo = document.getElementById("bannerPreviewVideo");
const previewEmpty = document.getElementById("bannerPreviewEmpty");
const bannerStatus = document.getElementById("bannerStatus");

let profileBannerDB;
let previewImageURL = null;
let previewVideoURL = null;

// Buka database banner yang sama dengan homepage
const bannerDBRequest = indexedDB.open("RidzStoreyDB", 1);

bannerDBRequest.onupgradeneeded = function (event) {
    const db = event.target.result;

    if (!db.objectStoreNames.contains("banner")) {
        db.createObjectStore("banner");
    }
};

bannerDBRequest.onsuccess = function (event) {
    profileBannerDB = event.target.result;
    loadProfileBanner();
};

bannerDBRequest.onerror = function () {
    bannerStatus.textContent = "Gagal membuka penyimpanan banner.";
};

// Tampilkan preview
function showBannerPreview(type, file) {
    previewImage.hidden = true;
    previewVideo.hidden = true;
    previewEmpty.hidden = true;

    if (type === "image") {
        if (previewImageURL) URL.revokeObjectURL(previewImageURL);

        previewImageURL = URL.createObjectURL(file);
        previewImage.src = previewImageURL;
        previewImage.hidden = false;

        bannerStatus.textContent = "Gambar banner sedang digunakan.";
    }

    if (type === "video") {
        if (previewVideoURL) URL.revokeObjectURL(previewVideoURL);

        previewVideoURL = URL.createObjectURL(file);
        previewVideo.src = previewVideoURL;
        previewVideo.hidden = false;
        previewVideo.load();
        previewVideo.play().catch(() => {});

        bannerStatus.textContent = "Video banner sedang digunakan.";
    }
}

// Muat banner tersimpan
function loadProfileBanner() {
    if (!profileBannerDB) return;

    const transaction = profileBannerDB.transaction("banner", "readonly");
    const store = transaction.objectStore("banner");

    const imageRequest = store.get("image");
    const videoRequest = store.get("video");

    let savedImage = null;
    let savedVideo = null;

    imageRequest.onsuccess = () => {
        savedImage = imageRequest.result;
    };

    videoRequest.onsuccess = () => {
        savedVideo = videoRequest.result;
    };

    transaction.oncomplete = () => {
        if (savedVideo) {
            showBannerPreview("video", savedVideo);
        } else if (savedImage) {
            showBannerPreview("image", savedImage);
        } else {
            previewImage.hidden = true;
            previewVideo.hidden = true;
            previewEmpty.hidden = false;
            bannerStatus.textContent = "Belum ada banner tersimpan.";
        }
    };
}

// Simpan banner baru
function saveProfileBanner(file, type) {
    if (!file || !profileBannerDB) return;

    const transaction = profileBannerDB.transaction("banner", "readwrite");
    const store = transaction.objectStore("banner");

    const oppositeKey = type === "image" ? "video" : "image";

    store.put(file, type);
    store.delete(oppositeKey);

    transaction.oncomplete = () => {
        showBannerPreview(type, file);
        alert("Banner berhasil diperbarui!");
    };

    transaction.onerror = () => {
        alert("Gagal menyimpan banner. Silakan coba lagi.");
    };
}

// Pilih gambar
if (bannerImagePicker) {
    bannerImagePicker.addEventListener("change", () => {
        const file = bannerImagePicker.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Pilih file gambar yang valid.");
            return;
        }

        saveProfileBanner(file, "image");
        bannerImagePicker.value = "";
    });
}

// Pilih video
if (bannerVideoPicker) {
    bannerVideoPicker.addEventListener("change", () => {
        const file = bannerVideoPicker.files[0];

        if (!file) return;

        if (!file.type.startsWith("video/")) {
            alert("Pilih file video yang valid.");
            return;
        }

        saveProfileBanner(file, "video");
        bannerVideoPicker.value = "";
    });
}