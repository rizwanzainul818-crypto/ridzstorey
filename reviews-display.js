
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
    getFirestore,
    collection,
    query,
    orderBy,
    limit,
    onSnapshot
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

const reviewsList = document.getElementById("reviewsList");
const averageRating = document.getElementById("averageRating");
const averageStars = document.getElementById("averageStars");
const reviewCount = document.getElementById("reviewCount");

const reviewsQuery = query(
    collection(db, "reviews"),
    orderBy("createdAt", "desc"),
    limit(6)
);

onSnapshot(reviewsQuery, (snapshot) => {
    reviewsList.innerHTML = "";

    if (snapshot.empty) {
        reviewsList.innerHTML = `
            <p class="reviews-empty">Belum ada ulasan pelanggan.</p>
        `;

        averageRating.textContent = "0.0";
        averageStars.textContent = "☆☆☆☆☆";
        reviewCount.textContent = "0 ulasan";
        return;
    }

    let totalRating = 0;

    snapshot.forEach((doc) => {
        const review = doc.data();
        totalRating += review.rating;

        const card = document.createElement("div");
        card.className = "review-item";

        const header = document.createElement("div");
        header.className = "review-item-header";

        const name = document.createElement("strong");
        name.textContent = review.name;

        const stars = document.createElement("span");
        stars.className = "review-item-stars";
        stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

        header.append(name, stars);

        const product = document.createElement("p");
        product.className = "review-item-product";
        product.textContent = review.product;

        const comment = document.createElement("p");
        comment.className = "review-item-comment";
        comment.textContent = review.comment;

        card.append(header, product, comment);
        reviewsList.appendChild(card);
    });

    const average = totalRating / snapshot.size;

    averageRating.textContent = average.toFixed(1);
    averageStars.textContent =
        "★".repeat(Math.round(average)) +
        "☆".repeat(5 - Math.round(average));

    reviewCount.textContent = `${snapshot.size} ulasan terbaru`;
}, (error) => {
    console.error("Gagal memuat ulasan:", error);
    reviewsList.textContent = "Ulasan belum dapat dimuat.";
});
