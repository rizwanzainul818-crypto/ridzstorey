
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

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

const ORDER_STORAGE_KEY = "ridzStoreyOrderIds";

window.saveRidzOrder = async function (product, packageName, price) {
    try {
        if (
            typeof product !== "string" ||
            typeof packageName !== "string" ||
            typeof price !== "string" ||
            !product.trim() ||
            !packageName.trim() ||
            !price.trim()
        ) {
            throw new Error("Data pesanan tidak lengkap.");
        }

        const orderData = {
            product: product.trim(),
            package: packageName.trim(),
            price: price.trim(),
            status: "Diproses",
            date: serverTimestamp(),
            createdAt: serverTimestamp()
        };

        const orderRef = await addDoc(
            collection(db, "orders"),
            orderData
        );

        // Simpan ID pesanan di perangkat pelanggan
        const savedIds = JSON.parse(
            localStorage.getItem(ORDER_STORAGE_KEY) || "[]"
        );

        if (!savedIds.includes(orderRef.id)) {
            savedIds.push(orderRef.id);
        }

        localStorage.setItem(
            ORDER_STORAGE_KEY,
            JSON.stringify(savedIds)
        );

        console.log("Pesanan berhasil disimpan:", orderRef.id);

        return true;

    } catch (error) {
        console.error("Gagal menyimpan pesanan:", error);
        alert("Pesanan gagal disimpan. Silakan coba lagi.");
        return false;
    }
};
