/* =========================
   RIDZ STOREY THEME SYSTEM
========================= */

(function () {
    const savedTheme =
        localStorage.getItem("ridzStoreyTheme") || "light";

    document.body.classList.toggle(
        "dark-theme",
        savedTheme === "dark"
    );
})();