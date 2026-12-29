(() => {
  const NUMERO = "5491124057130";
  const DISENO = "Llavero personalizado";
  const productos = [DISENO, "Llavero", "Soporte multiuso", "Adornos para pintar"];
  const $ = (id) => document.getElementById(id);

  const estilo = document.createElement("style");
  estilo.textContent = `
    #pedidos label{display:flex;flex-direction:column;gap:6px;margin:14px 0;font-weight:700}
    #pedidos input,#pedidos textarea{width:100%;padding:12px;font:16px sans-serif;border:2px solid var(--celeste);border-radius:14px}
    #pedidos .pe-producto{flex-direction:row;justify-content:space-between;align-items:center}
    #pedidos .pe-producto input{width:90px}
    #pe-enviar{width:100%;border:0;font-size:18px;cursor:pointer}`;
  document.head.appendChild(estilo);

  $("pedidos").innerHTML = `
    <h2>Hacé tu pedido</h2>
    <p>Poné la cantidad de lo que quieras. Dejá en 0 lo demás.</p>
    ${productos.map((p) => `
      <label class="pe-producto">${p}
        <input type="number" min="0" value="0" inputmode="numeric" data-producto="${p}">
      </label>`).join("")}
    <label>Tu nombre <input type="text" id="pe-nombre" autocomplete="name"></label>
    <label>¿Para cuándo lo necesitás? <input type="date" id="pe-fecha"></label>
    <label>Aclaraciones (colores, detalles) <textarea id="pe-notas" rows="3"></textarea></label>
    <button type="button" class="boton" id="pe-enviar">Enviar pedido por WhatsApp</button>
    <p id="pe-aviso" role="status"></p>
    <a id="pe-enlace" target="_blank" rel="noopener" hidden>Abrir el chat de Yuno 3D</a>`;

  function aArchivo(dataUrl) {
    const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) => c.charCodeAt(0));
    return new File([bytes], "mi-llavero-yuno3d.png", { type: "image/png" });
  }

  $("pe-enviar").addEventListener("click", async () => {
    const aviso = $("pe-aviso");
    const nombre = $("pe-nombre").value.trim();
    const elegidos = [...document.querySelectorAll("[data-producto]")]
      .map((i) => ({ producto: i.dataset.producto, cantidad: Math.floor(Number(i.value)) }))
      .filter((p) => p.cantidad > 0);

    if (!nombre || !elegidos.length) {
      aviso.textContent = "Completá tu nombre y la cantidad de al menos un producto.";
      return;
    }

    const lineas = [
      "¡Hola Yuno 3D! Quiero hacer un pedido.",
      "Nombre: " + nombre,
      ...elegidos.map((p) => `- ${p.cantidad} x ${p.producto}`)
    ];

    let diseno = null;
    if (elegidos.some((p) => p.producto === DISENO)) {
      try {
        diseno = window.obtenerDiseno();
      } catch (error) {
        aviso.textContent = "No se pudo generar el diseño. Abrí la página con Live Server.";
        return;
      }
      lineas.push("Color del llavero: " + diseno.color);
      lineas.push("Diseño: " + (diseno.detalles.join(", ") || "sin elementos"));
    }

    const fecha = $("pe-fecha").value.split("-").reverse().join("/");
    lineas.push("Para cuándo: " + (fecha || "sin fecha"));
    lineas.push("Aclaraciones: " + ($("pe-notas").value.trim() || "ninguna"));

    const mensaje = lineas.join("\n");
    const url = "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(mensaje);
    $("pe-enlace").href = url;
    $("pe-enlace").hidden = false;

    if (!diseno) {
      aviso.textContent = "Tocá Enviar en el chat de WhatsApp.";
      window.open(url, "_blank", "noopener");
      return;
    }

    const archivo = aArchivo(diseno.vista);
    if (navigator.canShare?.({ files: [archivo] })) {
      aviso.textContent = "Elegí WhatsApp y el chat de Yuno 3D (11 2405-7130).";
      try {
        await navigator.share({ files: [archivo], text: mensaje });
      } catch (error) {
        if (error.name !== "AbortError") {
          aviso.textContent = "No se pudo compartir. Descargá el diseño y adjuntalo en el chat.";
        }
      }
      return;
    }

    const descarga = document.createElement("a");
    descarga.href = diseno.vista;
    descarga.download = archivo.name;
    descarga.click();
    aviso.textContent = "Adjuntá en el chat la imagen que se descargó y tocá Enviar.";
    window.open(url, "_blank", "noopener");
  });
})();