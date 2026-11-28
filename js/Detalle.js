let producto = JSON.parse(localStorage.getItem("producto"));
let contar = 0;

if (producto) {
  if (document.getElementById("nombre")) document.getElementById("nombre").textContent = producto.nombre;
  if (document.getElementById("descripcion")) document.getElementById("descripcion").textContent = producto.descripcion || "";
  if (document.getElementById("precio")) document.getElementById("precio").textContent = `$ ${producto.precio}`;
  if (document.getElementById("stock")) document.getElementById("stock").textContent = `Disponibles: ${producto.stock}`;
  if (document.getElementById("imagen")) {
    document.getElementById("imagen").src = producto.imagen;
    document.getElementById("imagen").alt = producto.nombre;
  }
}

function restar() {
  if (contar > 0) {
    contar--;
    document.getElementById("contador").textContent = contar;
  }
}

function sumar() {
  if (producto && contar < producto.stock) {
    contar++;
    document.getElementById("contador").textContent = contar;
  } else {
    alert("No hay stock suficiente");
  }
}

const agregar = () => {
  if (!producto) {
    alert("No hay un producto seleccionado.");
    return;
  }

  if (contar === 0) {
    alert("Selecciona al menos 1 unidad antes de agregar.");
    return;
  }

  let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  const indiceExistente = carrito.findIndex(item => item.id === producto.id);

  if (indiceExistente !== -1) {
    const nuevaCantidad = carrito[indiceExistente].cantidad + contar;
    if (nuevaCantidad > producto.stock) {
      alert(`Solo puedes tener hasta ${producto.stock} unidades de este producto en el carrito.`);
      return;
    }
    carrito[indiceExistente].cantidad = nuevaCantidad;
  } else {
    carrito.push({
      ...producto,
      cantidad: contar
    });
  }

  localStorage.setItem("carrito", JSON.stringify(carrito));
  alert("Producto agregado al carrito");
  window.location.href = "carrito.html";
};