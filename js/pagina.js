(() => {
  const NUMERO = "5491124057130";
  const DISENO = "Llavero personalizado";
  const $ = (id) => document.getElementById(id);
  const marcar = (lista, elegido) =>
    lista.forEach((b) => b.setAttribute("aria-pressed", b === elegido));

  // ===== Portada =====
  const destacados = PRODUCTOS.filter((p) => p.portada);
  function portada(i) {
    const p = destacados[i];
    $("portada").innerHTML = `
      <span class="etiqueta">${p.portada}</span>
      <h1>${p.nombre}</h1>
      <img src="${p.foto}" alt="${p.nombre}">
      <a class="boton" href="${p.nombre === "Llavero" ? "#disena" : "#productos"}">
        ${p.nombre === "Llavero" ? "Diseñar el mío" : "Ver productos"}</a>
      <div class="puntos">${destacados.map((d, j) =>
        `<button type="button" data-i="${j}" aria-label="${d.nombre}" aria-pressed="${i === j}"></button>`
      ).join("")}</div>`;
  }
  $("portada").addEventListener("click", (ev) => {
    if (ev.target.dataset.i) portada(Number(ev.target.dataset.i));
  });
  if (destacados.length) portada(0);

  // ===== Catálogo con filtros =====
  function mostrar(categoria) {
    $("grilla").innerHTML = PRODUCTOS
      .filter((p) => categoria === "Todos" || p.categoria === categoria)
      .map((p) => `
        <article class="tarjeta">
          <img src="${p.foto}" alt="${p.nombre}" loading="lazy">
          <h3>${p.nombre}</h3>
          <p>${p.texto}</p>
          <b>${p.precio || "Consultar precio"}</b>
          <button type="button" class="boton" data-sumar="${p.nombre}">Agregar</button>
        </article>`).join("");
  }
  ["Todos", ...new Set(PRODUCTOS.map((p) => p.categoria))].forEach((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = c;
    b.setAttribute("aria-pressed", c === "Todos");
    b.addEventListener("click", () => {
      marcar([...$("filtros").children], b);
      mostrar(c);
    });
    $("filtros").appendChild(b);
  });
  mostrar("Todos");

  // ===== Formulario de pedido =====
  $("pedidos").innerHTML = `
    <h2>Tu pedido</h2>
    <p>Indicá las cantidades. Dejá en 0 lo que no quieras.</p>
    ${[DISENO, ...PRODUCTOS.map((p) => p.nombre)].map((n) => `
      <label class="cantidad">${n}
        <input type="number" min="0" value="0" inputmode="numeric" data-producto="${n}">
      </label>`).join("")}
    <label>Tu nombre <input type="text" id="pe-nombre" autocomplete="name"></label>
    <label>¿Para cuándo? <input type="date" id="pe-fecha"></label>
    <label>Aclaraciones <textarea id="pe-notas" rows="3"></textarea></label>
    <button type="button" class="boton" id="pe-enviar">Enviar pedido por WhatsApp</button>
    <p id="pe-aviso" role="status"></p>`;

  const campos = [...document.querySelectorAll("[data-producto]")];
  function contar() {
    const total = campos.reduce((s, c) => s + Math.max(0, Number(c.value)), 0);
    $("total").textContent = total ? `(${total})` : "";
  }
  $("pedidos").addEventListener("input", contar);

  $("grilla").addEventListener("click", (ev) => {
    const nombre = ev.target.dataset.sumar;
    if (!nombre) return;
    const campo = campos.find((c) => c.dataset.producto === nombre);
    campo.value = Number(campo.value) + 1;
    ev.target.textContent = `Agregado (${campo.value})`;
    contar();
  });

  function aArchivo(url) {
    const bytes = Uint8Array.from(atob(url.split(",")[1]), (c) => c.charCodeAt(0));
    return new File([bytes], "mi-llavero-yuno3d.png", { type: "image/png" });
  }

  $("pe-enviar").addEventListener("click", async () => {
    const aviso = $("pe-aviso");
    const nombre = $("pe-nombre").value.trim();
    const elegidos = campos.filter((c) => Number(c.value) > 0);
    if (!nombre || !elegidos.length) {
      aviso.textContent = "Completá tu nombre y al menos un producto.";
      return;
    }

    const lineas = [
      "¡Hola Yuno 3D! Quiero hacer un pedido.",
      "Nombre: " + nombre,
      ...elegidos.map((c) => `- ${c.value} x ${c.dataset.producto}`)
    ];

    let diseno = null;
    if (elegidos.some((c) => c.dataset.producto === DISENO)) {
      try {
        diseno = window.obtenerDiseno();
      } catch (error) {
        aviso.textContent = "No se pudo generar el diseño. Abrí la página con Live Server.";
        return;
      }
      lineas.push("Color: " + diseno.color);
      lineas.push("Diseño: " + (diseno.detalles.join(", ") || "sin elementos"));
    }
    lineas.push("Para cuándo: " + ($("pe-fecha").value.split("-").reverse().join("/") || "sin fecha"));
    lineas.push("Aclaraciones: " + ($("pe-notas").value.trim() || "ninguna"));

    const mensaje = lineas.join("\n");
    const chat = "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(mensaje);

    if (diseno) {
      const archivo = aArchivo(diseno.vista);
      if (navigator.canShare?.({ files: [archivo] })) {
        aviso.textContent = "Elegí WhatsApp y el chat de Yuno 3D (11 2405-7130).";
        await navigator.share({ files: [archivo], text: mensaje }).catch(() => {});
        return;
      }
      const descarga = document.createElement("a");
      descarga.href = diseno.vista;
      descarga.download = archivo.name;
      descarga.click();
    }
    aviso.innerHTML = (diseno ? "Adjuntá la imagen descargada y tocá Enviar. " : "Tocá Enviar en el chat. ") +
      `<a href="${chat}" target="_blank" rel="noopener">Abrir chat</a>`;
    window.open(chat, "_blank", "noopener");
  });

  // ===== Video: ilumina el paso actual =====
  const video = $("so-video");
  const pasos = [...document.querySelectorAll(".pasos button")];
  pasos.forEach((b) =>
    b.addEventListener("click", () => {
      video.currentTime = Number(b.dataset.segundo);
      video.play();
      video.scrollIntoView({ block: "start" });
    })
  );
  video.addEventListener("timeupdate", () => {
    const actual = pasos.filter((b) => video.currentTime >= Number(b.dataset.segundo)).pop();
    pasos.forEach((b) => b.removeAttribute("aria-current"));
    actual.setAttribute("aria-current", "step");
    $("so-actual").textContent = actual.textContent;
  });
})();