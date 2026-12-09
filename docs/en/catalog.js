(() => {
  const products = new Map((window.DERECH_CATALOG || []).map(item => [item.id, item]));
  for (const card of document.querySelectorAll('[data-product]')) {
    const product = products.get(card.dataset.product);
    if (!product) continue;
    card.querySelector('.price').textContent = '₪' + product.price;
    card.querySelector('.stock').hidden = !product.outOfStock;
    card.querySelector('.english-order').hidden = Boolean(product.outOfStock);
  }
})();
