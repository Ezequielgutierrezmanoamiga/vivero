const BASE_SDK = "https://" + "www." + "gstatic.com" + "/firebasejs/11.6.0";
const { initializeApp } = await import(`${BASE_SDK}/firebase-app.js`);
const { getFirestore, collection, onSnapshot } = await import(`${BASE_SDK}/firebase-firestore.js`);

const firebaseConfig = {
  apiKey: "AIzaSyA7bk_v4h0BQHKUQK-1jxY1Z7fDonrnxz0",
  authDomain: "vivero-e937c" + ".firebaseapp.com",
  projectId: "vivero-e937c",
  storageBucket: "vivero-e937c" + ".firebasestorage.app",
  messagingSenderId: "1084436895166",
  appId: "1:1084436895166:web:cc7cbba21da5db7a33d5ef",
  measurementId: "G-PQDQ6GDBVK"
};
const imagenesRespaldo = {
  bromelia: "Img/Bromelia.jfif",
  cactus: "Img/Cactus.jfif",
  clavel: "Img/Clavel.jfif",
  "helecho-canguro": "Img/Helecho canguro.jfif",
  lavanda: "Img/Lavanda.jfif",
  rosas: "Img/Rosas.jfif",
  "aloe-vera": "Img/aloe vera.jfif",
  margarita: "Img/margarita.jfif",
  portulaca: "Img/portulaca grandiflora.jfif",
  suculentas: "Img/suculentas.jfif"
};

function normalizarProducto(doc, index) {
  const raw = doc.data();
  const data = {};
  for (const [clave, valor] of Object.entries(raw)) {
    data[clave.trim().toLowerCase()] = valor;
  }

  const id = String(data.id || doc.id || `producto-${index}`).trim();
  const nombre = String(data.nombre || data.name || `Producto ${index + 1}`).trim();
  const imagenLocal = imagenesRespaldo[id] || imagenesRespaldo[nombre.toLowerCase()] || "";

  const precioLimpio = String(data.precio ?? data.price ?? 0).replace(/[^0-9.]/g, "");
  const stockLimpio = String(data.stock ?? data.cantidad ?? 0).replace(/[^0-9]/g, "");

  return {
    id,
    nombre,
    descripcion: data.descripcion || data.description || "",
    precio: Number(precioLimpio) || 0,
    stock: Math.max(0, Number(stockLimpio) || 0),
    imagen: String(data.imagen || data.image || data.url || imagenLocal).trim()
  };
}
function mostrarProductos(productos) {
  const contenedor = document.getElementById("boxproductos");
  if (!contenedor) return;

  contenedor.innerHTML = "";
  productos.forEach((producto) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "boxproducto";

    const imagen = document.createElement("img");
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;
    imagen.onerror = () => {
      const local = imagenesRespaldo[producto.id];
      if (local && !imagen.src.endsWith(local)) {
        imagen.src = local;
      }
    };

    const nombre = document.createElement("h2");
    nombre.textContent = producto.nombre;

    const descripcion = document.createElement("p");
    descripcion.textContent = producto.descripcion;

    const precio = document.createElement("h3");
    precio.textContent = `$ ${producto.precio}`;

    const stock = document.createElement("p");
    stock.textContent = producto.stock > 0 ? `Disponibles: ${producto.stock}` : "Agotado";

    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = producto.stock > 0 ? "Ver detalle" : "Sin stock";
    boton.disabled = producto.stock <= 0;
    boton.addEventListener("click", () => {
      localStorage.setItem("producto", JSON.stringify(producto));
      window.location.href = "detalle.html";
    });

    tarjeta.append(imagen, nombre, descripcion, precio, stock, boton);
    contenedor.appendChild(tarjeta);
  });
}

const contenedor = document.getElementById("boxproductos");
if (contenedor) {
  contenedor.innerHTML = "<p>Conectando a Firebase...</p>";
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

onSnapshot(
  collection(db, "productos"),
  (snap) => {
    if (snap.empty) {
      if (contenedor) {
        contenedor.innerHTML = "<p>Firebase conectó bien, pero la colección <b>'productos'</b> no tiene documentos.</p>";
      }
      return;
    }

    const productos = snap.docs.map((doc, index) => normalizarProducto(doc, index));
    localStorage.setItem("productos", JSON.stringify(productos));
    mostrarProductos(productos);
  },
  (error) => {
    if (contenedor) {
      contenedor.innerHTML = `<p>Error de Firebase (${error.code}): ${error.message}</p>`;
    }
  }
);