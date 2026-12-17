
const packages = document.querySelectorAll(".package-selectable");

const orderButton = document.getElementById("orderButton");
const checkoutBox = document.getElementById("checkoutBox");

const checkoutPackage = document.getElementById("checkoutPackage");
const checkoutPrice = document.getElementById("checkoutPrice");
const checkoutDuration = document.getElementById("checkoutDuration");

const proofFile = document.getElementById("proofFile");
const proofFileName = document.getElementById("proofFileName");
const proofPreview = document.getElementById("proofPreview");
const proofPreviewImage = document.getElementById("proofPreviewImage");

const checkoutButton = document.getElementById("checkoutButton");

let selectedPackage = null;
let selectedPrice = null;
let selectedDuration = null;
let selectedFile = null;

// PILIH PAKET
packages.forEach((item) => {
    item.addEventListener("click", () => {
        packages.forEach((pkg) => {
            pkg.classList.remove("selected");
        });

        item.classList.add("selected");

        selectedPackage = item.dataset.package;
        selectedPrice = Number(item.dataset.price);
        selectedDuration = item.dataset.duration;
    });
});

// TAMPILKAN CHECKOUT
orderButton.addEventListener("click", () => {
    if (!selectedPackage) {
        alert("Silakan pilih paket terlebih dahulu.");
        return;
    }

    checkoutPackage.textContent = selectedPackage;
    checkoutDuration.textContent = selectedDuration;

    checkoutPrice.textContent =
        "Rp" + selectedPrice.toLocaleString("id-ID");

    checkoutBox.style.display = "block";

    checkoutBox.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});

// PILIH BUKTI TRANSFER
proofFile.addEventListener("change", () => {
    if (!proofFile.files.length) {
        selectedFile = null;
        proofFileName.textContent = "";
        proofPreview.style.display = "none";
        proofPreviewImage.src = "";
        return;
    }

    selectedFile = proofFile.files[0];

    if (!selectedFile.type.startsWith("image/")) {
        alert("Pilih file gambar untuk bukti transfer.");
        proofFile.value = "";
        selectedFile = null;
        return;
    }

    proofFileName.textContent =
        "Bukti dipilih: " + selectedFile.name;

    proofPreviewImage.src =
        URL.createObjectURL(selectedFile);

    proofPreview.style.display = "block";
});

// LANJUT KE WHATSAPP
checkoutButton.addEventListener("click", async () => {
    if (!selectedPackage) {
        alert("Silakan pilih paket terlebih dahulu.");
        return;
    }

    if (!selectedFile) {
        alert("Silakan pilih screenshot bukti transfer.");
        return;
    }

    const formattedPrice =
        "Rp" + selectedPrice.toLocaleString("id-ID");

    const message =
        "Halo Ridz Storey 👋\n\n" +
        "Saya sudah melakukan pembayaran.\n\n" +
        "Produk: CapCut Pro\n" +
        "Paket: " + selectedPackage + "\n" +
        "Durasi: " + selectedDuration + "\n" +
        "Total: " + formattedPrice + "\n\n" +
        "Saya akan mengirimkan screenshot bukti transfer di chat ini.";

    const whatsappURL =
        "https://wa.me/6282299415755?text=" +
        encodeURIComponent(message);

    // Buka tab kosong agar tidak terhalang popup blocker
    const whatsappTab = window.open("about:blank", "_blank");

    checkoutButton.disabled = true;
    checkoutButton.textContent = "Menyimpan Pesanan...";

    try {
        const saved = await window.saveRidzOrder(
            "CapCut Pro",
            selectedPackage,
            formattedPrice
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
