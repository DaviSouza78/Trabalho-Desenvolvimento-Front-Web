document.addEventListener('DOMContentLoaded', () => {
  const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const cart = JSON.parse(localStorage.getItem('cart')) || [];

  const els = {
    tableBody: document.getElementById('cart-items'),
    total: document.getElementById('cart-total'),
    count: document.getElementById('cart-count'),
    checkout: document.getElementById('checkout-btn')
  };

  function save() {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  function updateBadge() {
    if (!els.count) return;
    const c = cart.reduce((s, it) => s + (Number(it.quantity) || 0), 0);
    els.count.textContent = c > 0 ? String(c) : '';
  }

  function renderCartIfPresent() {
    if (!els.tableBody || !els.total) {
      updateBadge();
      save();
      return;
    }
    els.tableBody.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
      const itemTotal = Number(item.price) * Number(item.quantity);
      total += itemTotal;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td data-label="Produto">${item.name}</td>
        <td data-label="Preço">${fmt.format(item.price)}</td>
        <td data-label="Quantidade">
          <input type="number" value="${item.quantity}" min="1" data-index="${index}" class="quantity-input">
        </td>
        <td data-label="Total">${fmt.format(itemTotal)}</td>
        <td data-label="Ação"><button class="remove-btn" data-index="${index}">Remover</button></td>
      `;
      els.tableBody.appendChild(row);
    });
    els.total.textContent = fmt.format(total);
    updateBadge();
    save();
  }

  window.addToCart = function (name, price) {
    const existingItem = cart.find((item) => item.name === name);
    if (existingItem) {
      existingItem.quantity++;
    } else {
      cart.push({ name, price: Number(price), quantity: 1 });
    }
    renderCartIfPresent();
    if (typeof window !== 'undefined') {
      alert(`${name} foi adicionado ao carrinho!`);
    }
  };

  if (els.tableBody) {
    els.tableBody.addEventListener('change', (event) => {
      const target = event.target;
      if (target && target.classList && target.classList.contains('quantity-input')) {
        const index = target.dataset.index;
        const newQuantity = parseInt(target.value, 10);
        if (newQuantity > 0 && cart[index]) {
          cart[index].quantity = newQuantity;
          renderCartIfPresent();
        }
      }
    });

    els.tableBody.addEventListener('click', (event) => {
      const target = event.target;
      if (target && target.classList && target.classList.contains('remove-btn')) {
        const index = target.dataset.index;
        cart.splice(index, 1);
        renderCartIfPresent();
      }
    });
  }

  if (els.checkout) {
    els.checkout.addEventListener('click', () => {
      if (cart.length === 0) return;
      cart.splice(0, cart.length);
      renderCartIfPresent();
      alert('Compra finalizada!');
    });
  }

  renderCartIfPresent();
});
