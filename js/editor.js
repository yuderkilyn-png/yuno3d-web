(() => {
  const $ = (id) => document.getElementById(id);
  const lienzo = $("ed-lienzo");
  const ctx = lienzo.getContext("2d");

  // Cambiá estos por los filamentos que tengan
  const colores = {
    Blanco: "#ffffff", Rojo: "#d02b32", Verde: "#24784e", Azul: "#2463a8",
    Celeste: "#62b8f4", Rosa: "#f28ab2", Amarillo: "#ffd23f", Negro: "#3a3d45"
  };

  // Tipografías disponibles: nombre y grosor
  const fuentes = {
    "Fredoka": 700, "Pacifico": 400, "Lobster": 400, "Dancing Script": 700,
    "Bangers": 400, "Anton": 400, "Permanent Marker": 400, "Press Start 2P": 400
  };

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Anton&family=Bangers&family=Dancing+Script:wght@700&family=Fredoka:wght@700&family=Lobster&family=Pacifico&family=Permanent+Marker&family=Press+Start+2P&display=swap";
  document.head.appendChild(link);

  const elementos = [];
  let base = "Blanco";
  let elegido = null;
  let arrastre = null;

  const foto = new Image();
  const capa = document.createElement("canvas");
  capa.width = 864;
  capa.height = 1152;
  foto.onload = () => dibujar();
  foto.src = "img/base-llavero.png";

  // ---------- Dibujo ----------
  function dibujarBase() {
    if (!foto.complete || !foto.naturalWidth) return;
    ctx.drawImage(foto, 0, 0, 864, 1152);
    if (base === "Blanco") return;

    const c = capa.getContext("2d");
    c.globalCompositeOperation = "source-over";
    c.fillStyle = colores[base];
    c.fillRect(0, 0, 864, 1152);
    c.globalCompositeOperation = "multiply";
    c.drawImage(foto, 0, 0, 864, 1152);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(foto, 0, 0, 864, 1152);

    ctx.save();
    ctx.beginPath();
    [[270, 378], [515, 378], [538, 353], [575, 353], [592, 385], [592, 1015], [270, 1015]]
      .forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.clip();
    ctx.drawImage(capa, 0, 0);
    ctx.restore();

    const k = foto.naturalWidth / 864;
    ctx.drawImage(foto, 543 * k, 330 * k, 20 * k, 48 * k, 543, 330, 20, 48);
  }

  const fuenteCss = (nombre) => `${fuentes[nombre]} 48px "${nombre}", sans-serif`;

  function trazar(e) {
    ctx.fillStyle = ctx.strokeStyle = e.color;
    ctx.beginPath();
    if (e.tipo === "imagen") {
      ctx.drawImage(e.imagen, -e.ancho / 2, -e.alto / 2, e.ancho, e.alto);
    } else if (e.tipo === "texto") {
      ctx.font = fuenteCss(e.fuente);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(e.texto, 0, 0);
    } else if (e.tipo === "linea") {
      ctx.lineWidth = e.grosor;
      ctx.lineCap = ctx.lineJoin = "round";
      const pasos = e.forma === "Recta" ? 1 : e.forma === "Zigzag" ? e.picos * 2 : 120;
      for (let i = 0; i <= pasos; i++) {
        const t = i / pasos;
        let y = 0;
        if (e.forma === "Zigzag") y = i % 2 ? -e.altura : e.altura;
        if (e.forma === "Ola") y = Math.sin(t * e.picos * Math.PI * 2) * e.altura;
        ctx.lineTo((t - 0.5) * e.largo, y);
      }
      ctx.stroke();
    } else if (e.forma === "Círculo") {
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.forma === "Cuadrado") {
      ctx.fillRect(-45, -45, 90, 90);
    } else if (e.forma === "Estrella") {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 ? 24 : 55;
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.fill();
    } else {
      ctx.moveTo(0, 45);
      ctx.bezierCurveTo(-80, -10, -40, -70, 0, -25);
      ctx.bezierCurveTo(40, -70, 80, -10, 0, 45);
      ctx.fill();
    }
  }

  function medidas(e) {
    if (e.tipo !== "linea") return [e.ancho, e.alto];
    const alto = e.forma === "Recta" ? 0 : e.altura * 2;
    return [e.largo + e.grosor, Math.max(alto + e.grosor, 40)];
  }

  function dibujar(guia = true) {
    ctx.clearRect(0, 0, 864, 1152);
    dibujarBase();
    elementos.forEach((e) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(285, 395, 294, 308);
      ctx.clip();
      ctx.translate(e.x, e.y);
      ctx.rotate((e.giro * Math.PI) / 180);
      ctx.scale(e.tamano / 100, e.tamano / 100);
      trazar(e);
      if (guia && e === elegido) {
        const [w, h] = medidas(e);
        ctx.setLineDash([9, 7]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ff8a00";
        ctx.strokeRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    });
  }

  function elegir(e) {
    elegido = e;
    $("ed-panel").hidden = !e;
    if (e) {
      const tipos = [e.tipo];
      if (e.tipo === "linea" && e.forma !== "Recta") tipos.push("ondas");
      document.querySelectorAll("#ed-panel [data-para]").forEach((el) => {
        el.hidden = !el.dataset.para.split(" ").some((t) => tipos.includes(t));
      });
      ["color", "tamano", "giro", "largo", "grosor", "picos", "altura"].forEach((d) => {
        if (e[d] !== undefined) $("ed-" + d).value = e[d];
      });
      if (e.fuente) cambiarFuente.value = e.fuente;
    }
    dibujar();
    guardar();
  }

  function agregar(datos) {
    const color = base === "Negro" || base === "Azul" ? "#ffffff" : "#23262f";
    const e = { x: 432, y: 550, tamano: 100, giro: 0, color, ...datos };
    elementos.push(e);
    elegir(e);
  }

  function borrarElegido() {
    if (!elegido) return;
    elementos.splice(elementos.indexOf(elegido), 1);
    elegir(null);
  }

  // ---------- Tipografías ----------
  function crearSelector(etiqueta) {
    const label = document.createElement("label");
    label.className = "ed-control";
    label.textContent = etiqueta;
    const select = document.createElement("select");
    select.style.cssText = "width:60%;padding:10px;font-size:16px;border-radius:12px";
    Object.keys(fuentes).forEach((nombre) => select.add(new Option(nombre, nombre)));
    label.appendChild(select);
    return [label, select];
  }

  const [labelNueva, fuenteNueva] = crearSelector("Tipografía");
  $("ed-nombre").parentElement.before(labelNueva);
  const [labelEditar, cambiarFuente] = crearSelector("Tipografía");
  labelEditar.dataset.para = "texto";
  $("ed-panel").querySelector("h3").after(labelEditar);

  // Espera a que cargue la letra y ajusta el ancho del texto
  async function medirTexto(e) {
    await document.fonts.load(fuenteCss(e.fuente), e.texto).catch(() => {});
    ctx.font = fuenteCss(e.fuente);
    e.ancho = ctx.measureText(e.texto).width;
  }

  cambiarFuente.addEventListener("change", async () => {
    const e = elegido;
    if (!e) return;
    e.fuente = cambiarFuente.value;
    await medirTexto(e);
    dibujar();
    guardar();
  });

  $("ed-agregar").addEventListener("click", async () => {
    const texto = $("ed-nombre").value.trim();
    if (!texto) return;
    $("ed-nombre").value = "";
    const datos = { tipo: "texto", texto, fuente: fuenteNueva.value, alto: 60 };
    await medirTexto(datos);
    datos.tamano = Math.max(30, Math.min(100, Math.floor(28000 / datos.ancho)));
    agregar(datos);
  });

  // ---------- Deshacer y rehacer ----------
  const barra = document.createElement("div");
  barra.id = "ed-historial";
  barra.className = "ed-fila";
  lienzo.after(barra);

  function crearBoton(padre, texto, accion) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ed-boton";
    b.textContent = texto;
    b.addEventListener("click", accion);
    padre.appendChild(b);
    return b;
  }

  const deshacer = crearBoton(barra, "Deshacer", () => volverA(posicion - 1));
  const rehacer = crearBoton(barra, "Rehacer", () => volverA(posicion + 1));
  const eliminar = crearBoton(barra, "Eliminar", borrarElegido);
  const vaciar = crearBoton(barra, "Vaciar", () => {
    elementos.length = 0;
    elegir(null);
  });

  const historial = [];
  let posicion = -1;
  const ids = new WeakMap();
  let contador = 0;

  function huella() {
    return JSON.stringify([base, elementos], (clave, valor) => {
      if (!(valor instanceof HTMLCanvasElement)) return valor;
      if (!ids.has(valor)) ids.set(valor, ++contador);
      return ids.get(valor);
    });
  }

  function guardar() {
    const actual = huella();
    if (historial[posicion]?.huella !== actual) {
      historial.splice(posicion + 1);
      historial.push({ huella: actual, base, copia: elementos.map((e) => ({ ...e })) });
      posicion++;
    }
    deshacer.disabled = posicion <= 0;
    rehacer.disabled = posicion >= historial.length - 1;
    eliminar.disabled = !elegido;
    vaciar.disabled = elementos.length === 0;
  }

  function volverA(nueva) {
    posicion = nueva;
    const estado = historial[posicion];
    base = estado.base;
    elementos.length = 0;
    elementos.push(...estado.copia.map((e) => ({ ...e })));
    marcarColor();
    elegir(null);
  }

  // ---------- Colores y formas ----------
  function marcarColor() {
    [...$("ed-colores").children].forEach((b) =>
      b.setAttribute("aria-pressed", b.getAttribute("aria-label") === base)
    );
  }

  Object.entries(colores).forEach(([nombre, valor]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.background = valor;
    b.setAttribute("aria-label", nombre);
    b.addEventListener("click", () => {
      base = nombre;
      marcarColor();
      dibujar();
    });
    $("ed-colores").appendChild(b);
  });
  marcarColor();

  ["Recta", "Zigzag", "Ola", "Círculo", "Cuadrado", "Estrella", "Corazón"].forEach((forma) => {
    crearBoton($("ed-formas"), forma, () => {
      const esLinea = ["Recta", "Zigzag", "Ola"].includes(forma);
      agregar(
        esLinea
          ? { tipo: "linea", forma, largo: 200, grosor: 10, picos: 3, altura: 20 }
          : { tipo: "forma", forma, ancho: 110, alto: 110 }
      );
    });
  });

  ["color", "tamano", "giro", "largo", "grosor", "picos", "altura"].forEach((d) => {
    $("ed-" + d).addEventListener("input", (ev) => {
      if (!elegido) return;
      elegido[d] = d === "color" ? ev.target.value : Number(ev.target.value);
      dibujar();
    });
  });

  // ---------- Imágenes ----------
  function quitarFondo(original, tolerancia) {
    const c = document.createElement("canvas");
    const w = (c.width = original.width);
    const h = (c.height = original.height);
    const x = c.getContext("2d");
    x.drawImage(original, 0, 0);
    const img = x.getImageData(0, 0, w, h);
    const p = img.data;
    const ref = [p[0], p[1], p[2]];
    const visto = new Uint8Array(w * h);
    const pila = [];
    const sumar = (i) => {
      if (!visto[i]) {
        visto[i] = 1;
        pila.push(i);
      }
    };
    for (let i = 0; i < w; i++) {
      sumar(i);
      sumar((h - 1) * w + i);
    }
    for (let j = 0; j < h; j++) {
      sumar(j * w);
      sumar(j * w + w - 1);
    }
    while (pila.length) {
      const i = pila.pop();
      const k = i * 4;
      const distancia = Math.hypot(p[k] - ref[0], p[k + 1] - ref[1], p[k + 2] - ref[2]);
      if (p[k + 3] > 0 && distancia > tolerancia) continue;
      p[k + 3] = 0;
      if (i % w > 0) sumar(i - 1);
      if (i % w < w - 1) sumar(i + 1);
      if (i >= w) sumar(i - w);
      if (i < w * (h - 1)) sumar(i + w);
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  $("ed-quitar").addEventListener("click", () => {
    elegido.imagen = quitarFondo(elegido.original, Number($("ed-tolerancia").value));
    dibujar();
  });

  $("ed-restaurar").addEventListener("click", () => {
    elegido.imagen = elegido.original;
    dibujar();
  });

  $("ed-archivo").addEventListener("change", (ev) => {
    const archivo = ev.target.files[0];
    if (!archivo) return;
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, 800 / Math.max(img.width, img.height));
      const original = document.createElement("canvas");
      original.width = Math.round(img.width * r);
      original.height = Math.round(img.height * r);
      original.getContext("2d").drawImage(img, 0, 0, original.width, original.height);
      const k = 220 / Math.max(original.width, original.height);
      agregar({
        tipo: "imagen", archivo: archivo.name, original, imagen: original,
        ancho: original.width * k, alto: original.height * k
      });
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(archivo);
    ev.target.value = "";
  });

  // ---------- Mover con el dedo ----------
  function punto(ev) {
    const r = lienzo.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) * 864) / r.width, y: ((ev.clientY - r.top) * 1152) / r.height };
  }

  function toca(e, p) {
    const a = (-e.giro * Math.PI) / 180;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const [w, h] = medidas(e);
    const k = e.tamano / 200;
    return (
      Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) <= w * k &&
      Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) <= h * k
    );
  }

  lienzo.addEventListener("pointerdown", (ev) => {
    const p = punto(ev);
    const e = [...elementos].reverse().find((el) => toca(el, p));
    elegir(e || null);
    if (!e) return;
    arrastre = { dx: p.x - e.x, dy: p.y - e.y };
    lienzo.setPointerCapture(ev.pointerId);
  });

  lienzo.addEventListener("pointermove", (ev) => {
    if (!arrastre || !elegido) return;
    const p = punto(ev);
    elegido.x = p.x - arrastre.dx;
    elegido.y = p.y - arrastre.dy;
    dibujar();
  });

  ["pointerup", "pointercancel"].forEach((tipo) =>
    lienzo.addEventListener(tipo, () => {
      arrastre = null;
      guardar();
    })
  );

  $("ed-frente").addEventListener("click", () => {
    elementos.push(...elementos.splice(elementos.indexOf(elegido), 1));
    dibujar();
  });

  $("ed-borrar").addEventListener("click", borrarElegido);
  $("disena").addEventListener("click", guardar);
  $("disena").addEventListener("change", guardar);

  // ---------- Datos para el pedido ----------
  window.obtenerDiseno = () => {
    dibujar(false);
    const vista = lienzo.toDataURL("image/png");
    dibujar();
    return {
      color: base,
      detalles: elementos.map((e) =>
        e.tipo === "texto" ? `"${e.texto}" (letra ${e.fuente})` : e.forma || e.archivo
      ),
      vista
    };
  };

  $("ed-descargar").addEventListener("click", () => {
    const enlace = document.createElement("a");
    enlace.href = window.obtenerDiseno().vista;
    enlace.download = "mi-llavero-yuno3d.png";
    enlace.click();
  });

  elegir(null);
  link.onload = () => document.fonts.load(fuenteCss("Fredoka")).then(() => dibujar());
})();