function leerJSON(clave, valorPredeterminado) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return valor ?? valorPredeterminado;
  } catch {
    return valorPredeterminado;
  }
}

let carrito = leerJSON("carrito", []);
carrito = Array.isArray(carrito) ? carrito : [];

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

// Función central para sumar o restar stock en "productos" y "producto"
function modificarStockGlobal(idProducto, cambio) {
  let productos = leerJSON("productos", []);
  productos = Array.isArray(productos) ? productos : [];
  const idx = productos.findIndex(p => p.id === idProducto);

  if (idx !== -1) {
    productos[idx].stock += cambio; // cambio puede ser positivo (devolver) o negativo (consumir)
    localStorage.setItem("productos", JSON.stringify(productos));

    // Si este producto estaba abierto en detalle, actualizarlo también
    let prodActual = leerJSON("producto", null);
    if (prodActual && prodActual.id === idProducto) {
      prodActual.stock = productos[idx].stock;
      localStorage.setItem("producto", JSON.stringify(prodActual));
    }
    return productos[idx].stock;
  }
  return 0;
}

function obtenerStockDisponible(idProducto) {
  let productos = leerJSON("productos", []);
  productos = Array.isArray(productos) ? productos : [];
  const prod = productos.find(p => p.id === idProducto);
  return prod ? prod.stock : 0;
}

function cargarCarrito() {
  const tabla = document.getElementById("tabla-carrito");
  const totalElemento = document.getElementById("total-carrito");
  const btnFinalizar = document.getElementById("btn-finalizar");

  tabla.innerHTML = "";
  let total = 0;

  if (carrito.length === 0) {
    tabla.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center;">Tu carrito está vacío.</td>
      </tr>
    `;
    if (totalElemento) totalElemento.textContent = "Total: $ 0";
    if (btnFinalizar) btnFinalizar.disabled = true;
    return;
  }

  for (let i = 0; i < carrito.length; i++) {
    const producto = carrito[i];
    const subtotal = producto.precio * producto.cantidad;
    total += subtotal;

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td><img src="${producto.imagen}" alt="${producto.nombre}" width="100"></td>
      <td>${producto.nombre}</td>
      <td>$ ${producto.precio}</td>
      <td>
        <div class="cantidad-controles">
          <button type="button" class="btn-cantidad" onclick="cambiarCantidad(${i}, -1)">-</button>
          <span>${producto.cantidad}</span>
          <button type="button" class="btn-cantidad" onclick="cambiarCantidad(${i}, 1)">+</button>
        </div>
      </td>
      <td>$ ${subtotal}</td>
      <td><button type="button" class="btn-eliminar" onclick="eliminarProducto(${i})">Eliminar</button></td>
    `;
    tabla.appendChild(fila);
  }

  if (totalElemento) totalElemento.textContent = `Total: $ ${total}`;
  if (btnFinalizar) btnFinalizar.disabled = false;
}

function cambiarCantidad(indice, delta) {
  const item = carrito[indice];
  if (!item) return;

  if (delta > 0) {
    // Quiere agregar 1 más desde el carrito: verificar si queda stock libre
    const stockLibre = obtenerStockDisponible(item.id);
    if (stockLibre <= 0) {
      alert("No hay más stock disponible de este producto.");
      return;
    }
    item.cantidad += 1;
    item.stock = modificarStockGlobal(item.id, -1); // Resta 1 del stock general
  } else if (delta < 0) {
    // Quiere restar 1 desde el carrito
    if (item.cantidad - 1 <= 0) {
      eliminarProducto(indice);
      return;
    }
    item.cantidad -= 1;
    item.stock = modificarStockGlobal(item.id, 1); // Devuelve 1 al stock general
  }

  guardarCarrito();
  cargarCarrito();
}

function eliminarProducto(indice) {
  const item = carrito[indice];
  if (item) {
    // Devuelve TODA la cantidad que estaba en el carrito al stock general
    modificarStockGlobal(item.id, item.cantidad);
  }
  carrito.splice(indice, 1);
  guardarCarrito();
  cargarCarrito();
}

function finalizarCompra() {
  if (carrito.length === 0) {
    alert("El carrito está vacío.");
    return;
  }

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  // Al finalizar la compra NO se devuelve el stock, porque ya se vendió
  carrito = [];
  guardarCarrito();
  cargarCarrito();
  alert(`¡Gracias por tu compra! Total abonado: $ ${total}`);
}

cargarCarrito();