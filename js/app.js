// Importar Firebase y Firestore desde CDN (funciona directo en el navegador)
import { initializeApp } from "https://gstatic.com";
import { getFirestore, collection, getDocs, addDoc } from "https://gstatic.com";

const firebaseConfig = {
  apiKey: "AIzaSyA7bk_v4h0BQHKUQK-1jxY1Z7fDonrnxz0",
  authDomain: "vivero-e937c.firebaseapp.com",
  projectId: "vivero-e937c",
  storageBucket: "vivero-e937c.firebasestorage.app",
  messagingSenderId: "1084436895166",
  appId: "1:1084436895166:web:cc7cbba21da5db7a33d5ef",
  measurementId: "G-PQDQ6GDBVK"
};

// Inicializar Firebase y la base de datos
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const productosIniciales = [
  { id: 1, nombre: "Suculenta", imagen: "Img/suculentas.jfif", descripcion: "Planta resistente de bajo mantenimiento.", precio: 1900, stock: 25 },
  { id: 2, nombre: "Claveles", imagen: "Img/Clavel.jfif", descripcion: "Flores aromáticas de colores vibrantes.", precio: 1500, stock: 18 },
  { id: 3, nombre: "Cactus", imagen: "Img/Cactus.jfif", descripcion: "Ideal para interiores luminosos y poco riego.", precio: 1200, stock: 30 },
  { id: 4, nombre: "Lavanda", imagen: "Img/Lavanda.jfif", descripcion: "Planta aromática relajante para exterior.", precio: 1400, stock: 20 },
  { id: 5, nombre: "Aloe vera", imagen: "Img/aloe vera.jfif", descripcion: "Planta medicinal de fácil cuidado.", precio: 1600, stock: 14 },
  { id: 6, nombre: "Portulaca", imagen: "Img/portulaca grandiflora.jfif", descripcion: "Planta rastrera con flores muy vistosas.", precio: 1800, stock: 50 },
  { id: 7, nombre: "Rosas", imagen: "Img/Rosas.jfif", descripcion: "Clásico rosal de jardín.", precio: 2200, stock: 12 },
  { id: 8, nombre: "Margaritas", imagen: "Img/margarita.jfif", descripcion: "Flores silvestres alegres y duraderas.", precio: 1700, stock: 16 },
  { id: 9, nombre: "Bromelias", imagen: "Img/Bromelia.jfif", descripcion: "Planta tropical de follaje llamativo.", precio: 1300, stock: 40 },
  { id: 10, nombre: "Helecho canguro", imagen: "Img/Helecho canguro.jfif", descripcion: "Helecho de hojas brillantes para sombra.", precio: 1000, stock: 35 }
];

let productos = [];

async function cargarDesdeFirebase() {
  const contenedor = document.getElementById("boxproductos");
  contenedor.innerHTML = "<p>Cargando plantas...</p>";

  try {
    const productosRef = collection(db, "productos");
    let snapshot = await getDocs(productosRef);

    // Si la base de datos en Firebase está vacía, sube tus productos iniciales automáticamente
    if (snapshot.empty) {
      for (const prod of productosIniciales) {
        await addDoc(productosRef, prod);
      }
      snapshot = await getDocs(productosRef);
    }

    // Guardar los productos traídos de Firebase en la lista
    productos = snapshot.docs.map(doc => ({
      firebaseId: doc.id,
      ...doc.data()
    }));

    // Ordenar por el id numérico original (1 al 10)
    productos.sort((a, b) => a.id - b.id);

    renderizarProductos();
  } catch (error) {
    console.error("Error al conectar con Firebase:", error);
    contenedor.innerHTML = "<p>Error al cargar los productos. Revisa la consola (F12).</p>";
  }
}

function renderizarProductos() {
  const contenedor = document.getElementById("boxproductos");
  contenedor.innerHTML = "";

  for (let i = 0; i < productos.length; i++) {
    const prod = productos[i];
    let tarjeta = document.createElement("div");
    tarjeta.className = "boxproducto";
    tarjeta.innerHTML = `
      <h2>${prod.nombre}</h2>
      <img src="${prod.imagen}" alt="${prod.nombre}" width="200">
      <p>${prod.descripcion}</p>
      <h3>$ ${prod.precio}</h3>
      <p>${prod.stock > 0 ? `Stock: ${prod.stock}` : "Sin stock"}</p>
      <button type="button" onclick="verdetalle(${prod.id})" ${prod.stock <= 0 ? "disabled" : ""}>
        ${prod.stock > 0 ? "Ver detalle" : "Agotado"}
      </button>
    `;
    contenedor.appendChild(tarjeta);
  }
}

function verdetalle(idproducto) {
  const buscarProducto = productos.find(p => p.id === parseInt(idproducto));
  localStorage.setItem("producto", JSON.stringify(buscarProducto));
  window.location.href = "detalle.html";
}

// Hacer visible verdetalle para el HTML
window.verdetalle = verdetalle;

// Iniciar carga
cargarDesdeFirebase();