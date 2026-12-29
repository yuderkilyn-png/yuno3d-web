(() => {
  // ===== Completá con datos reales =====
  const INFO = [
    ["¿Cómo pido?", "Armá tu pedido acá y envialo por WhatsApp."],
    ["Envíos y retiro", "Lo coordinamos por WhatsApp según tu zona."],
    ["Pago y tiempos", "Consultanos al hacer el pedido."]
  ];
  // Solo opiniones reales y con permiso: ["Texto", "Nombre"]
  const OPINIONES = [];

  const estilo = document.createElement("style");
  estilo.textContent = `
    body{padding-bottom:calc(76px + env(safe-area-inset-bottom))}
    html{scroll-padding-bottom:90px}
    .ca-tarjeta img{height:auto;aspect-ratio:1;object-fit:cover}
    .ca-info .boton{width:100%}
    #ed-lienzo{width:auto;max-width:100%;height:min(62vh,520px)}
    .me-caja{margin:12px 0;padding:14px 16px;border:2px solid var(--celeste);border-radius:16px}
    .me-menu{position:fixed;z-index:20;left:0;right:0;bottom:0;max-width:560px;margin:auto;display:flex;background:var(--fondo);border-top:2px solid var(--celeste);padding-bottom:env(safe-area-inset-bottom)}
    .me-menu a{flex:1;padding:8px 2px;text-align:center;color:var(--letra);text-decoration:none;font:700 13px Fredoka,system-ui,sans-serif}
    .me-menu span{display:block;font-size:22px}`;
  document.head.appendChild(estilo);

  const seccion = document.createElement("section");
  seccion.id = "info";
  seccion.innerHTML =
    "<h2>Envíos y preguntas</h2>" +
    INFO.map(([t, d]) => `<div class="me-caja"><h3>${t}</h3><p>${d}</p></div>`).join("") +
    (OPINIONES.length
      ? "<h2>Opiniones</h2>" +
        OPINIONES.map(([t, n]) => `<div class="me-caja"><p>“${t}”</p><b>${n}</b></div>`).join("")
      : "");
  document.getElementById("pedidos").before(seccion);

  const menu = document.createElement("nav");
  menu.className = "me-menu";
  menu.innerHTML = `
    <a href="#productos"><span>🛍️</span>Productos</a>
    <a href="#disena"><span>🎨</span>Diseñar</a>
    <a href="#soportes"><span>▶️</span>Soporte</a>
    <a href="#pedidos"><span>🛒</span>Pedido <b id="me-total"></b></a>`;
  document.body.appendChild(menu);

  function contar() {
    const total = [...document.querySelectorAll("[data-producto]")]
      .reduce((suma, campo) => suma + Math.max(0, Number(campo.value)), 0);
    document.getElementById("me-total").textContent = total ? `(${total})` : "";
  }
  document.addEventListener("click", contar);
  document.addEventListener("input", contar);
})();