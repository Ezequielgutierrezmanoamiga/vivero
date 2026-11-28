let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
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

  const nuevaCantidad = item.cantidad + delta;

  if (nuevaCantidad <= 0) {
    eliminarProducto(indice);
    return;
  }

  if (typeof item.stock === "number" && nuevaCantidad > item.stock) {
    alert("No hay stock suficiente");
    return;
  }

  item.cantidad = nuevaCantidad;
  guardarCarrito();
  cargarCarrito();
}

function eliminarProducto(indice) {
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
  carrito = [];
  guardarCarrito();
  cargarCarrito();
  alert(`¡Gracias por tu compra! Total abonado: $ ${total}`);
}

cargarCarrito();