import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getFirestore, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA7bk_v4h0BQHKUQK-1jxY1Z7fDonrnxz0",
  authDomain: "vivero-e937c.firebaseapp.com",
  projectId: "vivero-e937c",
  storageBucket: "vivero-e937c.firebasestorage.app",
  messagingSenderId: "1084436895166",
  appId: "1:1084436895166:web:cc7cbba21da5db7a33d5ef",
  measurementId: "G-PQDQ6GDBVK"
};

const catalogoLocal = [
  { id: "bromelia", nombre: "Bromelia", descripcion: "Planta tropical de hojas vistosas y fácil mantenimiento.", precio: 3500, stock: 8, imagen: "Img/Bromelia.jfif" },
  { id: "cactus", nombre: "Cactus", descripcion: "Cactus resistente, ideal para interiores luminosos.", precio: 2200, stock: 12, imagen: "Img/Cactus.jfif" },
  { id: "clavel", nombre: "Clavel", descripcion: "Flor colorida y aromática para decorar tu hogar.", precio: 1800, stock: 15, imagen: "Img/Clavel.jfif" },
  { id: "helecho-canguro", nombre: "Helecho canguro", descripcion: "Helecho decorativo con hojas exuberantes.", precio: 4200, stock: 7, imagen: "Img/Helecho canguro.jfif" },
  { id: "lavanda", nombre: "Lavanda", descripcion: "Planta aromática que atrae polinizadores.", precio: 2600, stock: 10, imagen: "Img/Lavanda.jfif" },
  { id: "rosas", nombre: "Rosas", descripcion: "Clásicas flores para regalar o embellecer el jardín.", precio: 3000, stock: 9, imagen: "Img/Rosas.jfif" },
  { id: "aloe-vera", nombre: "Aloe vera", descripcion: "Suculenta resistente con múltiples usos.", precio: 2400, stock: 14, imagen: "Img/aloe vera.jfif" },
  { id: "margarita", nombre: "Margarita", descripcion: "Flor alegre y sencilla de cuidar.", precio: 1700, stock: 16, imagen: "Img/margarita.jfif" },
  { id: "portulaca", nombre: "Portulaca grandiflora", descripcion: "Planta tapizante de flores llamativas.", precio: 2100, stock: 11, imagen: "Img/portulaca grandiflora.jfif" },
  { id: "suculentas", nombre: "Suculentas", descripcion: "Combinación decorativa de plantas resistentes.", precio: 2800, stock: 13, imagen: "Img/suculentas.jfif" }
];

function leerProductosGuardados() {
  try {
    const guardados = JSON.parse(localStorage.getItem("productos"));
    return Array.isArray(guardados) ? guardados : null;
  } catch {
    return null;
  }
}

function normalizarProducto(doc, index) {
  const data = doc && typeof doc === "object" && "data" in doc ? doc.data() : doc;
  if (!data || typeof data !== "object") return null;

  const id = data.id || (doc && doc.id) || `producto-${index}`;
  const nombre = data.nombre || data.name || `Producto ${index + 1}`;
  const respaldoLocal = catalogoLocal.find(
    (item) => item.id === id || item.nombre.toLowerCase() === nombre.toLowerCase()
  );

  return {
    id,
    nombre,
    descripcion: data.descripcion || data.description || respaldoLocal?.descripcion || "",
    precio: Number(data.precio ?? data.price ?? respaldoLocal?.precio ?? 0),
    stock: Math.max(0, Number(data.stock ?? data.cantidad ?? respaldoLocal?.stock ?? 0)),
    imagen: data.imagen || data.image || data.url || respaldoLocal?.imagen || ""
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
      const local = catalogoLocal.find((item) => item.id === producto.id);
      if (local && imagen.src !== local.imagen) {
        imagen.src = local.imagen;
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

function cargarProductos() {
  const iniciales = leerProductosGuardados() || catalogoLocal;
  mostrarProductos(iniciales);

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);

  onSnapshot(
    collection(db, "productos"),
    (snap) => {
      if (snap.size > 0) {
        const productos = snap.docs
          .map((doc, index) => normalizarProducto(doc, index))
          .filter(Boolean);

        localStorage.setItem("productos", JSON.stringify(productos));
        mostrarProductos(productos);
      } else {
        console.warn("Firebase conectado, pero la colección 'productos' está vacía.");
      }
    },
    (error) => {
      console.error("Error al leer Firebase:", error.code, error.message);
    }
  );
}

cargarProductos();