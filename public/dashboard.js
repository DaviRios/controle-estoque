const elements = Object.fromEntries([
  'connection', 'stock', 'order-count', 'attempt-count', 'create-demo', 'product',
  'run-race', 'buy-one', 'restock', 'action-status', 'round-summary', 'attempts',
  'history-empty', 'history-table', 'order-list',
].map((id) => [id, document.getElementById(id)]));

const dateFormat = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'medium' });
const selectedActions = [elements['run-race'], elements['buy-one'], elements.restock];

function setBusy(busy) {
  elements['create-demo'].disabled = busy;
  elements.product.disabled = busy || !elements.product.value;
  for (const button of selectedActions) button.disabled = busy || !elements.product.value;
}

async function request(path, payload) {
  const options = payload === undefined ? { cache: 'no-store' } : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  };
  try {
    const response = await fetch(path, options);
    const data = await response.json();
    setConnection('online', 'API on-line');
    return { status: response.status, ok: response.ok, data };
  } catch {
    setConnection('offline', 'API indisponível');
    throw new Error('Falha ao comunicar com a API.');
  }
}

async function load(path, payload) {
  const response = await request(path, payload);
  if (!response.ok) throw new Error(response.data.message);
  return response.data;
}

function setConnection(state, label) {
  elements.connection.dataset.state = state;
  elements.connection.textContent = label;
}

function setActionStatus(message, error = false) {
  elements['action-status'].textContent = message;
  elements['action-status'].classList.toggle('error', error);
}

function renderHistory(product, orders) {
  elements.stock.textContent = product?.stock ?? '—';
  elements['order-count'].textContent = product ? orders.length : '—';
  elements['history-empty'].textContent = product ? 'Nenhum pedido gravado.' : 'Selecione um produto para ver os pedidos.';
  elements['history-empty'].hidden = orders.length > 0;
  elements['history-table'].hidden = orders.length === 0;

  const rows = orders.map((order) => {
    const row = document.createElement('tr');
    for (const value of [order.id, order.quantity, dateFormat.format(new Date(order.createdAt))]) {
      row.insertCell().textContent = value;
    }
    return row;
  });
  elements['order-list'].replaceChildren(...rows);
}

async function refreshProduct() {
  const id = elements.product.value;
  if (!id) {
    renderHistory(null, []);
    return;
  }
  const [product, orders] = await Promise.all([
    load(`/api/products/${id}`), load(`/api/products/${id}/orders`),
  ]);
  renderHistory(product, orders);
}

async function refreshCatalog(preferredId) {
  const products = await load('/api/products');
  const options = products.map(({ id, name, sku }) => new Option(`${name} · ${sku}`, id));
  elements.product.replaceChildren(...(options.length ? options : [new Option('Nenhum produto', '')]));
  if (products.some(({ id }) => id === preferredId)) elements.product.value = preferredId;
  await refreshProduct();
}

function resetRound() {
  elements.attempts.replaceChildren();
  elements['attempt-count'].textContent = '—';
  elements['round-summary'].textContent = elements.product.value
    ? 'Dispare uma compra para ver a resposta da API.'
    : 'Prepare um cenário para começar.';
}

function renderAttempts(attempts) {
  const accepted = attempts.filter(({ status }) => status === 201).length;
  const denied = attempts.filter(({ data }) => data.code === 'INSUFFICIENT_STOCK').length;
  const summary = [];
  if (accepted) summary.push(accepted === 1 ? '1 compra confirmada' : `${accepted} compras confirmadas`);
  if (denied) summary.push(denied === 1 ? '1 compra recusada' : `${denied} compras recusadas`);
  const other = attempts.length - accepted - denied;
  if (other) summary.push(other === 1 ? '1 falha' : `${other} falhas`);
  elements['round-summary'].textContent = summary.join(' · ');
  elements['attempt-count'].textContent = attempts.length;

  const items = attempts.map(({ status, data }, index) => {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    const badge = document.createElement('span');
    const detail = document.createElement('span');
    title.textContent = `Compra ${index + 1}`;
    badge.className = `result ${status === 201 ? 'success' : 'failure'}`;
    badge.textContent = status ? `HTTP ${status}` : 'Sem resposta';
    detail.className = 'detail';
    detail.textContent = status === 201 ? `Pedido ${data.order.id}` : data.message;
    item.append(title, badge, detail);
    return item;
  });
  elements.attempts.replaceChildren(...items);
}

async function withBusy(action) {
  setBusy(true);
  setActionStatus('');
  try {
    await action();
  } catch (error) {
    setActionStatus(error.message || 'Falha ao comunicar com a API.', true);
  } finally {
    setBusy(false);
  }
}

async function runPurchases(count) {
  const productId = elements.product.value;
  elements.attempts.replaceChildren();
  elements['attempt-count'].textContent = '—';
  elements['round-summary'].textContent = 'Aguardando respostas da API…';
  const requests = Array.from({ length: count }, () => request('/api/orders', { productId, quantity: 1 }));
  const settled = await Promise.allSettled(requests);
  renderAttempts(settled.map((result) => result.status === 'fulfilled'
    ? result.value
    : { status: 0, data: { message: 'A API não respondeu à tentativa.' } }));
  await refreshProduct();
}

elements['create-demo'].addEventListener('click', () => withBusy(async () => {
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(5)), (value) => value.toString(16).padStart(2, '0')).join('');
  const product = await load('/api/products', { sku: `IPHONE-${suffix.toUpperCase()}`, name: 'iPhone', stock: 1 });
  await refreshCatalog(product.id);
  resetRound();
  setActionStatus('Cenário preparado com 1 unidade.');
}));

elements.product.addEventListener('change', () => withBusy(async () => {
  resetRound();
  renderHistory(null, []);
  await refreshProduct();
}));

elements['run-race'].addEventListener('click', () => withBusy(() => runPurchases(2)));
elements['buy-one'].addEventListener('click', () => withBusy(() => runPurchases(1)));
elements.restock.addEventListener('click', () => withBusy(async () => {
  await load(`/api/products/${elements.product.value}/restock`, { quantity: 1 });
  await refreshProduct();
  setActionStatus('Uma unidade adicionada ao estoque.');
}));

await withBusy(async () => {
  await refreshCatalog();
  resetRound();
});
