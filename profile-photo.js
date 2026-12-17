// ===== PROFILE PHOTO SYSTEM =====

const profileButton = document.getElementById("profileButton");
const profileInput = document.getElementById("profileInput");
const profilePhoto = document.getElementById("profilePhoto");
const profileInitial = document.getElementById("profileInitial");

if (profileButton && profileInput && profilePhoto && profileInitial) {

    // Muat foto yang sudah tersimpan
    const savedPhoto = localStorage.getItem("ridzStoreyProfile");

    if (savedPhoto) {
        profilePhoto.src = savedPhoto;
        profilePhoto.hidden = false;
        profileInitial.hidden = true;
    }

    // Buka galeri
    profileButton.addEventListener("click", () => {
        profileInput.click();
    });

    // Simpan foto baru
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
            try {
                localStorage.setItem(
                    "ridzStoreyProfile",
                    e.target.result
                );

                profilePhoto.src = e.target.result;
                profilePhoto.hidden = false;
                profileInitial.hidden = true;

            } catch (error) {
                alert("Foto terlalu besar untuk disimpan. Coba gambar yang lebih kecil.");
            }
        };

        reader.readAsDataURL(file);
    });
}