/* =========================
   BANNER EDITOR - PERSISTENT
========================= */

const bannerImageInput = document.getElementById("bannerImageInput");
const bannerVideoInput = document.getElementById("bannerVideoInput");

const bannerImage = document.getElementById("bannerImage");
const bannerVideo = document.getElementById("bannerVideo");
const bannerEdit = document.getElementById("bannerEdit");


/* =========================
   DATABASE BANNER
========================= */

let bannerDB;

const request = indexedDB.open("RidzStoreyDB", 1);

request.onupgradeneeded = function (event) {

    bannerDB = event.target.result;

    if (!bannerDB.objectStoreNames.contains("banner")) {
        bannerDB.createObjectStore("banner");
    }

};

request.onsuccess = function (event) {

    bannerDB = event.target.result;

    loadSavedBanner();

};


/* =========================
   LOAD BANNER TERSIMPAN
========================= */

function loadSavedBanner() {

    if (!bannerDB) return;

    const transaction = bannerDB.transaction(
        ["banner"],
        "readonly"
    );

    const store = transaction.objectStore("banner");

    const imageRequest = store.get("image");
    const videoRequest = store.get("video");


    imageRequest.onsuccess = function () {

        const blob = imageRequest.result;

        if (!blob || !bannerImage) return;

        const imageURL = URL.createObjectURL(blob);

        bannerImage.src = imageURL;
        bannerImage.style.opacity = "1";

    };


    videoRequest.onsuccess = function () {

        const blob = videoRequest.result;

        if (!blob || !bannerVideo) return;

        const videoURL = URL.createObjectURL(blob);

        bannerVideo.src = videoURL;

        bannerVideo.style.opacity = "1";
        bannerVideo.style.display = "block";
        bannerVideo.style.visibility = "visible";
        bannerVideo.style.zIndex = "1";

        if (bannerImage) {
            bannerImage.style.opacity = "0";
        }

        bannerVideo.load();

        bannerVideo.play().catch(() => {});

    };

}


/* =========================
   TOMBOL EDIT
========================= */

if (bannerEdit) {

    bannerEdit.addEventListener("click", () => {

        const choice = confirm(
            "OK = Pilih Video\nCancel = Pilih Gambar"
        );

        if (choice) {

            if (bannerVideoInput) {
                bannerVideoInput.click();
            }

        } else {

            if (bannerImageInput) {
                bannerImageInput.click();
            }

        }

    });

}
/* =========================
   ALIGHT MOTION CHECKOUT
========================= */

const packages = document.querySelectorAll(".package-selectable");
const orderButton = document.getElementById("orderButton");

const checkoutBox = document.getElementById("checkoutBox");
const checkoutPackage = document.getElementById("checkoutPackage");
const checkoutPrice = document.getElementById("checkoutPrice");
const checkoutButton = document.getElementById("checkoutButton");

const proofFile = document.getElementById("proofFile");
const proofFileName = document.getElementById("proofFileName");

const proofPreview = document.getElementById("proofPreview");
const proofPreviewImage = document.getElementById("proofPreviewImage");

let selectedPackage = null;
let selectedPrice = null;
let selectedFile = null;


/* Pilih paket */

packages.forEach((item) => {

    item.addEventListener("click", () => {

        packages.forEach((pkg) => {
            pkg.classList.remove("selected");
        });

        item.classList.add("selected");

        selectedPackage = item.dataset.package;

        if (selectedPackage === "Email Buyer") {
            selectedPrice = "Rp5.000";
        }

        if (selectedPackage === "Email Seller") {
            selectedPrice = "Rp3.000";
        }
    });

});


/* Tampilkan checkout */

if (orderButton) {

    orderButton.addEventListener("click", () => {

        if (!selectedPackage) {
            alert("Silakan pilih paket terlebih dahulu.");
            return;
        }

        checkoutPackage.textContent = selectedPackage;
        checkoutPrice.textContent = selectedPrice;

        checkoutBox.style.display = "block";

        checkoutBox.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });

}


/* Pilih screenshot bukti transfer */

if (proofFile) {

    proofFile.addEventListener("change", () => {

        if (!proofFile.files.length) {

            selectedFile = null;
            proofFileName.textContent = "";
            proofPreview.style.display = "none";
            proofPreviewImage.src = "";

            return;
        }

        selectedFile = proofFile.files[0];

        proofFileName.textContent =
            "Bukti dipilih: " + selectedFile.name;

        const imageURL = URL.createObjectURL(selectedFile);

        proofPreviewImage.src = imageURL;
        proofPreview.style.display = "block";

    });

}



/* Lanjut ke WhatsApp */

if (checkoutButton) {

    checkoutButton.addEventListener("click", async () => {

        if (!selectedPackage) {
            alert("Silakan pilih paket terlebih dahulu.");
            return;
        }

        if (!selectedFile) {
            alert("Silakan pilih screenshot bukti transfer terlebih dahulu.");
            return;
        }

        const message =
            "Halo Ridz Storey 👋\n\n" +
            "Saya sudah melakukan pembayaran.\n\n" +
            "Produk: Alight Motion Premium\n" +
            "Paket: " + selectedPackage + "\n" +
            "Durasi: 1 Tahun\n" +
            "Harga: " + selectedPrice + "\n\n" +
            "Saya akan mengirimkan screenshot bukti transfer di chat ini.";

        const whatsappURL =
            "https://wa.me/6282299415755?text=" +
            encodeURIComponent(message);

        // Siapkan tab WhatsApp
        const whatsappTab = window.open("about:blank", "_blank");

        checkoutButton.disabled = true;
        checkoutButton.textContent = "Menyimpan Pesanan...";

        try {

            if (typeof window.saveRidzOrder !== "function") {
                throw new Error("Sistem pesanan belum siap.");
            }

            const saved = await window.saveRidzOrder(
                "Alight Motion Premium",
                selectedPackage,
                selectedPrice
            );

            if (!saved) {
                if (whatsappTab) whatsappTab.close();
                return;
            }

            if (whatsappTab) {
                whatsappTab.location.href = whatsappURL;
            } else {
                window.location.href = whatsappURL;
            }

        } catch (error) {

            console.error(error);

            if (whatsappTab) whatsappTab.close();

            alert("Pesanan gagal disimpan. Silakan coba lagi.");

        } finally {

            checkoutButton.disabled = false;
            checkoutButton.textContent = "Lanjut";

        }

    });

}
// ===== PROFILE PHOTO =====
const profileButton = document.getElementById("profileButton");
const profileInput = document.getElementById("profileInput");
const profilePhoto = document.getElementById("profilePhoto");
const profileInitial = document.getElementById("profileInitial");

if (profileButton && profileInput && profilePhoto && profileInitial) {

    // Buka galeri saat foto profil ditekan
    profileButton.addEventListener("click", () => {
        profileInput.click();
    });

    // Tampilkan foto yang dipilih
    profileInput.addEventListener("change", (event) => {
        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Pilih file gambar ya!");
            profileInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = (e) => {
            profilePhoto.src = e.target.result;
            profilePhoto.hidden = false;
            profileInitial.hidden = true;

            // Simpan foto di browser
            try {
                localStorage.setItem(
                    "ridzStoreyProfile",
                    e.target.result
                );
            } catch (error) {
                alert("Foto terlalu besar untuk disimpan. Coba gambar yang lebih kecil.");
            }
        };

        reader.readAsDataURL(file);
    });

    // Muat foto tersimpan saat halaman dibuka
    const savedPhoto = localStorage.getItem("ridzStoreyProfile");

    if (savedPhoto) {
        profilePhoto.src = savedPhoto;
        profilePhoto.hidden = false;
        profileInitial.hidden = true;
    }
}
/* =========================
   THEME SYSTEM
========================= */

const themeToggle = document.getElementById("themeToggle");

// Terapkan tema tersimpan
const savedTheme = localStorage.getItem("ridzStoreyTheme") || "light";

document.body.classList.toggle(
    "dark-theme",
    savedTheme === "dark"
);

// Buat popup tema
if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        const choice = confirm(
            "Pilih tema:\n\nOK = Dark Theme\nCancel = Light Theme"
        );

        const selectedTheme = choice ? "dark" : "light";

        localStorage.setItem(
            "ridzStoreyTheme",
            selectedTheme
        );

        document.body.classList.toggle(
            "dark-theme",
            selectedTheme === "dark"
        );

    });

}