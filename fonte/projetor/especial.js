// ---------- Projeto especial: the cart turned into a jet ski / lancha with a rider (Festival de Verão KV) ----------
// Its controls lived inside the B2B cart bar and confused everyday use; they now have their own bar,
// at the end of the panel, under "Projetos especiais". Same buttons, same behaviour (nodes are moved, not copied).
{
  const row = document.querySelector('.la-row');
  if (row) {
    const bar = document.createElement('div');
    bar.className = 'bar especial'; bar.id = 'g-especial'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Festival de Verão · Lancha');
    bar.innerHTML = '<span class="label">Festival de Verão · Lancha</span>';
    bar.appendChild(row);
    bar.insertAdjacentHTML('beforeend', '<span class="note">Projeto especial: usa o Carrinho Prancha - B2B como lancha ou jet ski, com piloto na cesta. Só para KVs especiais, como o Festival de Verão.</span>');
    (document.getElementById('c-hdri') || document.getElementById('c-kv') || document.querySelector('.controls > .bar:last-of-type')).after(bar);
  }
}
