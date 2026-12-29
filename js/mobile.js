document.addEventListener("DOMContentLoaded", () => {
  // Lazy loading en imágenes secundarias (dejá logo/hero fuera si querés)
  document.querySelectorAll("img:not([data-critical])").forEach((img) => {
    if (!img.hasAttribute("loading")) {
      img.setAttribute("loading", "lazy");
    }
  });

  // Teclados más cómodos en inputs si faltan
  document.querySelectorAll('input[type="tel"]').forEach((el) => {
    if (!el.getAttribute("inputmode")) el.setAttribute("inputmode", "tel");
  });
});