const productos = [
  {
    nombre: "Llavero de Santa",
    texto: "Abre latas, sostiene tu celu y lleva tus llaves.",
    color: "#b3202a",
    foto: "img/santa.png"
  },
  {
    nombre: "Soporte para casco",
    texto: "Colgá tu casco, bolso o campera en la pared.",
    color: "#1d5f99",
    foto: "img/casco.png"
  },
  {
    nombre: "Adornos para pintar",
    texto: "Pintá, lavá y volvé a pintar.",
    color: "#1f6b45",
    foto: "img/adorno.png"
  }
];

const portada = document.getElementById("portada");
const barrido = document.getElementById("barrido");
const titulo = document.getElementById("titulo");
const texto = document.getElementById("texto");
const foto = document.getElementById("foto");
const miniaturas = document.getElementById("miniaturas");

let actual = 0;

productos.forEach((producto, i) => {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.setAttribute("aria-label", producto.nombre);
  boton.setAttribute("aria-pressed", i === actual);

  const imagen = document.createElement("img");
  imagen.src = producto.foto;
  imagen.alt = "";

  boton.appendChild(imagen);
  boton.addEventListener("click", () => mostrar(i));
  miniaturas.appendChild(boton);
});

function animar(elemento, clase) {
  elemento.classList.remove(clase);
  void elemento.offsetWidth;
  elemento.classList.add(clase);
}

function mostrar(i) {
  if (i === actual) return;

  const producto = productos[i];

  portada.style.background = productos[actual].color;
  barrido.style.background = producto.color;
  animar(barrido, "activo");

  titulo.textContent = producto.nombre;
  texto.textContent = producto.texto;
  foto.src = producto.foto;
  foto.alt = producto.nombre;
  animar(foto, "entra");

  actual = i;

  [...miniaturas.children].forEach((boton, j) => {
    boton.setAttribute("aria-pressed", j === actual);
  });
}

barrido.addEventListener("animationend", () => {
  portada.style.background = productos[actual].color;
});