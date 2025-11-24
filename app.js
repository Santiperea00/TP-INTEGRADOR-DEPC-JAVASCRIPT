/* 
   ESTADOS GLOBALES 
    */
let carrito = [];            // array de items: {id, title, price, quantity}
let productos = [];          
let cargandoProductos = false;
let errorServidor = null;

/* 
   SELECTORES
    */
const productsContainer = document.getElementById("products-container");
const cartContainer = document.getElementById("cart-container");
const totalContainer = document.getElementById("total-container");
const errorContainer = document.getElementById("error-container");
const cartBadge = document.getElementById("cart-badge");

  /*  SETTERS (SIEMPRE usar)
    */
function setCarrito(nuevoCarrito) {
  carrito = nuevoCarrito;
  renderCarrito();
  renderTotal();
  renderProducts(); 
}

function setProductos(nuevosProductos) {
  productos = nuevosProductos;
  renderProducts();
}

function setCargandoProductos(valorBooleano) {
  cargandoProductos = valorBooleano;
  renderProducts(); 
}

function setErrorServidor(error) {
  errorServidor = error;
  renderError();
}

/*
   RENDERS (DOM)
    */
function renderError() {
  errorContainer.innerHTML = "";
  if (errorServidor) {
    const p = document.createElement("p");
    p.textContent = errorServidor;
    errorContainer.appendChild(p);
  }
}

function renderProducts() {
  productsContainer.innerHTML = "";

  if (cargandoProductos) {
    const spinner = document.createElement("div");
    spinner.className = "loading-spinner";
    productsContainer.appendChild(spinner);
    return;
  }

  if (errorServidor) return; // renderError ya muestra mensaje arriba

  productos.forEach(prod => {
    const inCart = carrito.find(i => i.id === prod.id);

    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
      <img src="${prod.images?.[0] ?? ''}" class="product-img" alt="${escapeHtml(prod.title)}">
      <div>
        <div class="product-title">${escapeHtml(prod.title)}</div>
        <div class="product-price">$${prod.price}</div>
        <div class="product-stock">Stock: ${prod.stock}</div>
      </div>
    `;

    // acciones
    const actions = document.createElement("div");
    actions.className = "product-actions";

    if (!inCart) {
      const addBtn = document.createElement("button");
      addBtn.className = "btn btn-primary full";
      addBtn.textContent = "Agregar al carrito";
      addBtn.addEventListener("click", () => handleAgregar(prod.id));
      actions.appendChild(addBtn);
    } else {
      // mostrar contador y botones +/- y Quitar del carrito
      const qtyBadge = document.createElement("div");
      qtyBadge.className = "qty-badge";
      qtyBadge.textContent = `Cantidad: ${inCart.quantity}`;

      const btnPlus = document.createElement("button");
      btnPlus.className = "btn btn-primary";
      btnPlus.textContent = "+";
      btnPlus.addEventListener("click", () => handleSumar(prod.id));

      const btnMinus = document.createElement("button");
      btnMinus.className = "btn btn-muted";
      btnMinus.textContent = "-";
      btnMinus.addEventListener("click", () => handleRestar(prod.id));

      const btnRemove = document.createElement("button");
      btnRemove.className = "btn btn-danger";
      btnRemove.textContent = "Quitar del carrito";
      btnRemove.addEventListener("click", () => handleQuitar(prod.id));

      actions.appendChild(qtyBadge);
      actions.appendChild(btnPlus);
      actions.appendChild(btnMinus);
      actions.appendChild(btnRemove);
    }

    card.appendChild(actions);
    productsContainer.appendChild(card);
  });
}

function renderCarrito() {
  cartContainer.innerHTML = "";

  if (carrito.length === 0) {
    cartContainer.innerHTML = "<p>El carrito está vacío.</p>";
    cartBadge.textContent = "0";
    return;
  }

  // Items
  carrito.forEach(item => {
    const div = document.createElement("div");
    div.className = "cart-item";

    div.innerHTML = `
      <div class="cart-item-info">
        <div><strong>${escapeHtml(item.title)}</strong></div>
        <div>$${item.price} c/u</div>
      </div>
    `;

    const controls = document.createElement("div");
    controls.className = "cart-item-controls";

    const btnPlus = document.createElement("button");
    btnPlus.className = "btn btn-primary";
    btnPlus.textContent = "+";
    btnPlus.addEventListener("click", () => handleSumar(item.id));

    const qty = document.createElement("div");
    qty.className = "qty-badge";
    qty.textContent = item.quantity;

    const btnMinus = document.createElement("button");
    btnMinus.className = "btn btn-muted";
    btnMinus.textContent = "-";
    btnMinus.addEventListener("click", () => handleRestar(item.id));

    const btnRemove = document.createElement("button");
    btnRemove.className = "btn btn-danger";
    btnRemove.textContent = "Eliminar";
    btnRemove.addEventListener("click", () => handleQuitar(item.id));

    controls.appendChild(btnPlus);
    controls.appendChild(qty);
    controls.appendChild(btnMinus);
    controls.appendChild(btnRemove);

    div.appendChild(controls);
    cartContainer.appendChild(div);
  });

  // Vaciar carrito
  const vaciarBtn = document.createElement("button");
  vaciarBtn.className = "btn btn-danger full";
  vaciarBtn.textContent = "Vaciar carrito";
  vaciarBtn.addEventListener("click", () => {
    setCarrito([]);
  });
  cartContainer.appendChild(vaciarBtn);
  cartBadge.textContent = carrito.reduce((acc, i) => acc + i.quantity, 0);
}

function renderTotal() {
  totalContainer.innerHTML = "";

  const total = carrito.reduce((acc, i) => acc + i.price * i.quantity, 0);

  const div = document.createElement("div");
  div.innerHTML = `
    <div class="total-amount">Total: $${total}</div>
  `;

  if (carrito.length > 0) {
    const confirmar = document.createElement("button");
    confirmar.className = "btn btn-primary full";
    confirmar.textContent = "Confirmar carrito";
    confirmar.addEventListener("click", () => {
      alert(`El total de tu compra es $${total}`);
      setCarrito([]);
    });
    div.appendChild(confirmar);
  }

  totalContainer.appendChild(div);
}

/* 
   HANDLERS / LOGICA DEL CARRITO
    */
function handleAgregar(id) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;

  const existe = carrito.find(i => i.id === id);
  if (existe) {

    handleSumar(id);
    return;
  }

  if (prod.stock <= 0) {
    alert("No hay stock disponible de este producto.");
    return;
  }

  setCarrito([...carrito, {
    id: prod.id,
    title: prod.title,
    price: prod.price,
    quantity: 1
  }]);
}

function handleQuitar(id) {
  setCarrito(carrito.filter(i => i.id !== id));
}

function handleSumar(id) {
  const prod = productos.find(p => p.id === id);
  if (!prod) return;

  const newCart = carrito.map(item => {
    if (item.id !== id) return item;
            // controlar stock
    if (item.quantity >= prod.stock) {
     
      return item;
    }
    return { ...item, quantity: item.quantity + 1 };
  });

  setCarrito(newCart);
}

function handleRestar(id) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;

  if (item.quantity <= 1) {
  
    handleQuitar(id);
    return;
  }

  const newCart = carrito.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
  setCarrito(newCart);
}

/* 
   CONSUMO DE API (fetch + async/await)
   
    */
async function cargarProductos() {
  try {
    setErrorServidor(null);
    setCargandoProductos(true);

    const res = await fetch("https://dummyjson.com/products");
    if (!res.ok) throw new Error(`HTTP ${res.status} - Error al descargar productos`);

    const data = await res.json();
   
    setProductos(data.products || []);
  } catch (err) {
    setErrorServidor(String(err.message || err));
  } finally {
    setCargandoProductos(false);
  }
}

/* 
   UTILIDADES
    */
function escapeHtml(text){
  if(!text) return "";
  return text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}

/* 
   INICIALIZACIÓN
    */
document.addEventListener("DOMContentLoaded", () => {
  
  cargarProductos();

  
  renderError();
  renderProducts();
  renderCarrito();
  renderTotal();
});
