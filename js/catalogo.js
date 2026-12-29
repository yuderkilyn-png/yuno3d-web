(() => {
  // El nombre "pedido" tiene que ser igual al de js/pedido.js
  const catalogo = [
    {
      pedido: "Llavero",
      foto: "img/llavero-fondo.jpeg",
      texto: "Tres en uno: llavero, abrelatas y apoyo para el celular."
    },
    {
      pedido: "Soporte multiuso",
      foto: "img/soporte-portada.jpeg",
      texto: "Para colgar casco, campera y correas. Se atornilla a la pared."
    },
    {
      pedido: "Adornos para pintar",
      foto: "img/adornofondo.jpeg",
      texto: "Pintá, lavá y volvé a pintar."
    }
  ];

  const estilo = document.createElement("style");
  estilo.textContent = `
    .ca-tarjeta{margin:18px 0;border:2px solid var(--celeste);border-radius:24px;overflow:hidden}
    .ca-tarjeta img{display:block;width:100%;height:260px;object-fit:contain;background:#e9e4dc}
    .ca-info{padding:16px}
    .ca-info .boton{border:0;cursor:pointer;font-size:16px}`;
  document.head.appendChild(estilo);

  const seccion = document.createElement("section");
  seccion.id = "productos";
  seccion.innerHTML = `
    <h2>Nuestros productos</h2>
    ${catalogo.map((p) => `
      <article class="ca-tarjeta">
        <img src="${p.foto}" alt="${p.pedido}" loading="lazy">
        <div class="ca-info">
          <h3>${p.pedido}</h3>
          <p>${p.texto}</p>
          <button type="button" class="boton" data-sumar="${p.pedido}">Agregar al pedido</button>
          <p role="status"></p>
        </div>
      </article>`).join("")}`;

  // Se ubica antes del editor de llaveros
  document.getElementById("disena").before(seccion);

  seccion.addEventListener("click", (ev) => {
    const boton = ev.target.closest("[data-sumar]");
    if (!boton) return;

    const campo = document.querySelector(`[data-producto="${boton.dataset.sumar}"]`);
    if (!campo) return;

    campo.value = Number(campo.value) + 1;
    boton.nextElementSibling.innerHTML =
      `Llevás ${campo.value}. <a href="#pedidos">Ir a mi pedido</a>`;
  });
})();