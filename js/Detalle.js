function leerJSON(clave, valorPredeterminado) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return valor ?? valorPredeterminado;
  } catch {
    return valorPredeterminado;
  }
}

let productoGuardado = leerJSON("producto", null);
let productos = leerJSON("productos", []);
productos = Array.isArray(productos) ? productos : [];

// Sincronizar con el catálogo general para tener siempre el stock más reciente
let producto = productoGuardado 
  ? (productos.find(p => p.id === productoGuardado.id) || productoGuardado) 
  : null;

let contar = 0;

function actualizarVistaStock() {
  const stockEl = document.getElementById("stock");
  const btnAgregar = document.querySelector("button[onclick='agregar()']");

  if (!producto) return;

  const stockRestante = producto.stock - contar;

  if (stockEl) {
    stockEl.textContent = stockRestante > 0 
      ? `Disponibles: ${stockRestante}` 
      : "Disponibles: 0 (Agotado)";
  }

  if (btnAgregar) {
    btnAgregar.disabled = producto.stock <= 0;
  }
}

if (producto) {
  if (document.getElementById("nombre")) document.getElementById("nombre").textContent = producto.nombre;
  if (document.getElementById("descripcion")) document.getElementById("descripcion").textContent = producto.descripcion || "";
  if (document.getElementById("precio")) document.getElementById("precio").textContent = `$ ${producto.precio}`;
  if (document.getElementById("imagen")) {
    document.getElementById("imagen").src = producto.imagen;
    document.getElementById("imagen").alt = producto.nombre;
  }
  actualizarVistaStock();
}

function restar() {
  if (contar > 0) {
    contar--;
    document.getElementById("contador").textContent = contar;
    actualizarVistaStock();
  }
}

function sumar() {
  if (!producto || producto.stock <= 0) {
    alert("Producto sin stock");
    return;
  }

  if (contar < producto.stock) {
    contar++;
    document.getElementById("contador").textContent = contar;
    actualizarVistaStock();
  } else {
    alert("No hay stock suficiente");
  }
}

const agregar = () => {
  if (!producto) {
    alert("No hay un producto seleccionado.");
    return;
  }

  if (producto.stock <= 0) {
    alert("Este producto está agotado.");
    return;
  }

  if (contar === 0) {
    alert("Selecciona al menos 1 unidad antes de agregar.");
    return;
  }

  let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  const indiceExistente = carrito.findIndex(item => item.id === producto.id);

  // 1. Descontar stock definitivo
  producto.stock -= contar;

  // 2. Actualizar en la lista general "productos"
  const indiceLista = productos.findIndex(p => p.id === producto.id);
  if (indiceLista !== -1) {
    productos[indiceLista].stock = producto.stock;
    localStorage.setItem("productos", JSON.stringify(productos));
  }

  // 3. Actualizar "producto" individual
  localStorage.setItem("producto", JSON.stringify(producto));

  // 4. Agregar o sumar en el carrito (guardando también el stock actualizado)
  if (indiceExistente !== -1) {
    carrito[indiceExistente].cantidad += contar;
    carrito[indiceExistente].stock = producto.stock;
  } else {
    carrito.push({
      ...producto,
      cantidad: contar
    });
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));
  contar = 0;
  document.getElementById("contador").textContent = contar;
  actualizarVistaStock();

  alert("Producto agregado al carrito");
  window.location.href = "carrito.html";
};