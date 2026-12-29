(() => {
  const video = document.getElementById("so-video");
  const botones = [...document.querySelectorAll(".so-pasos button")];

  // Cada botón lleva el video a ese momento
  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      video.currentTime = Number(boton.dataset.segundo);
      video.play();
      video.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  // Marca el paso que se está viendo
  video.addEventListener("timeupdate", () => {
    const actual = botones.findLast((b) => video.currentTime >= Number(b.dataset.segundo));
    botones.forEach((b) => {
      if (b === actual) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
  });
})();