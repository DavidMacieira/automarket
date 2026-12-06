/* =========================================================
   AutoMarket – página inicial
   Dados em localStorage (temporário). Quando a base de dados
   estiver pronta, substitua apenas o objeto "api" por fetch().
   Sessão: o login deve guardar em localStorage:
   localStorage.setItem('am_user', JSON.stringify({ id: '123', nome: 'Rui' }))
========================================================= */

const CARS_KEY = 'am_cars';
const USER_KEY = 'am_user';
const $ = (id) => document.getElementById(id);

/* ---------- Camada de dados ---------- */
const seed = [
  { id: 's1', ownerId: 'demo', brand: 'Mercedes-Benz', model: 'G 63 AMG', year: 2021, km: 28000, fuel: 'Gasolina', price: 189000, contact: 'demo@automarket.pt', img: '', sold: false, createdAt: 6 },
  { id: 's2', ownerId: 'demo', brand: 'BMW', model: 'Série 3 320d', year: 2019, km: 82000, fuel: 'Diesel', price: 27500, contact: '912 345 678', img: '', sold: false, createdAt: 5 },
  { id: 's3', ownerId: 'demo', brand: 'Toyota', model: 'RAV4 Hybrid', year: 2021, km: 41000, fuel: 'Híbrido', price: 33900, contact: '913 456 789', img: '', sold: false, createdAt: 4 },
  { id: 's4', ownerId: 'demo', brand: 'Tesla', model: 'Model 3', year: 2022, km: 19000, fuel: 'Elétrico', price: 36900, contact: 'demo@automarket.pt', img: '', sold: false, createdAt: 3 },
];

const api = {
  list() {
    try {
      const raw = localStorage.getItem(CARS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignora */ }
    api.save(seed);
    return [...seed];
  },
  save(cars) { try { localStorage.setItem(CARS_KEY, JSON.stringify(cars)); } catch (e) { toast('Não foi possível guardar.'); } },
  create(car) { const c = api.list(); c.push(car); api.save(c); },
  update(id, patch) { api.save(api.list().map((x) => (x.id === id ? { ...x, ...patch } : x))); },
  remove(id) { api.save(api.list().filter((x) => x.id !== id)); },
};

/* ---------- Estado ---------- */
let user = null;
try { user = JSON.parse(localStorage.getItem(USER_KEY)); } catch (e) { user = null; }
let onlyMine = false;

/* ---------- Utilitários ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const eur = (n) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
const km = (n) => new Intl.NumberFormat('pt-PT').format(n) + ' km';
const safeImg = (u) => (/^https?:\/\//i.test(u) ? u : '');

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.id);
  toast.id = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- Render ---------- */
function render() {
  const q = $('f-q').value.trim().toLowerCase();
  const max = Number($('f-max').value) || Infinity;
  const fuel = $('f-fuel').value;
  const sort = $('f-sort').value;

  let cars = api.list().filter((c) =>
    (!onlyMine || (user && c.ownerId === user.id)) &&
    `${c.brand} ${c.model}`.toLowerCase().includes(q) &&
    c.price <= max && (!fuel || c.fuel === fuel));

  cars.sort((a, b) => sort === 'asc' ? a.price - b.price : sort === 'desc' ? b.price - a.price : b.createdAt - a.createdAt);

  $('list-title').textContent = onlyMine ? 'Os meus anúncios' : 'Anúncios';
  $('count').textContent = `${cars.length} ${cars.length === 1 ? 'resultado' : 'resultados'}`;

  $('grid').innerHTML = cars.length ? cars.map(cardHTML).join('') :
    `<p class="empty">${onlyMine ? 'Ainda não tem anúncios. Clique em “Anunciar carro”.' : 'Nenhum anúncio encontrado com estes filtros.'}</p>`;
}

function cardHTML(c) {
  const mine = user && c.ownerId === user.id;
  const img = safeImg(c.img);
  const actions = mine
    ? `<button class="btn ghost sm" data-act="edit" data-id="${esc(c.id)}">Editar</button>
       <button class="btn ghost sm" data-act="sold" data-id="${esc(c.id)}">${c.sold ? 'Reativar' : 'Marcar vendido'}</button>
       <button class="btn danger ghost sm" data-act="del" data-id="${esc(c.id)}">Eliminar</button>`
    : `<button class="btn primary sm" data-act="contact" data-id="${esc(c.id)}">Contactar vendedor</button>`;
  return `<article class="card ${c.sold ? 'sold' : ''}">
    <div class="photo">${img ? `<img src="${esc(img)}" alt="${esc(c.brand)} ${esc(c.model)}" loading="lazy">` : '<div class="ph">Sem fotografia</div>'}
      ${c.sold ? '<span class="badge">Vendido</span>' : ''}</div>
    <div class="body">
      <h3>${esc(c.brand)} ${esc(c.model)}</h3>
      <p class="meta">${esc(c.year)} · ${km(c.km)} · ${esc(c.fuel)}</p>
      <p class="price">${eur(c.price)}</p>
      <div class="btns">${actions}</div>
    </div></article>`;
}

/* ---------- Sessão / topbar ---------- */
function renderUser() {
  $('btn-login').hidden = !!user;
  $('btn-logout').hidden = !user;
  $('btn-mine').hidden = !user;
  if (user) $('btn-logout').textContent = `Sair (${user.nome || 'utilizador'})`;
}

/* ---------- Modal (criar / editar) ---------- */
const modal = $('modal');

function openForm(car) {
  if (!user) { window.location.href = 'login.html'; return; }
  $('car-form').reset();
  $('modal-title').textContent = car ? 'Editar anúncio' : 'Novo anúncio';
  $('c-id').value = car ? car.id : '';
  if (car) {
    $('c-brand').value = car.brand; $('c-model').value = car.model; $('c-year').value = car.year;
    $('c-km').value = car.km; $('c-fuel').value = car.fuel; $('c-price').value = car.price;
    $('c-contact').value = car.contact; $('c-img').value = car.img || '';
  }
  modal.showModal();
}

$('car-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = {
    brand: $('c-brand').value.trim(), model: $('c-model').value.trim(),
    year: Number($('c-year').value), km: Number($('c-km').value),
    fuel: $('c-fuel').value, price: Number($('c-price').value),
    contact: $('c-contact').value.trim(), img: $('c-img').value.trim(),
  };
  const id = $('c-id').value;
  if (id) { api.update(id, data); toast('Anúncio atualizado.'); }
  else { api.create({ ...data, id: 'c' + Date.now(), ownerId: user.id, sold: false, createdAt: Date.now() }); toast('Anúncio publicado.'); }
  modal.close();
  render();
});
$('c-cancel').addEventListener('click', () => modal.close());

/* ---------- Eventos ---------- */
$('grid').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act]');
  if (!b) return;
  const car = api.list().find((c) => c.id === b.dataset.id);
  if (!car) return;
  const mine = user && car.ownerId === user.id;

  if (b.dataset.act === 'contact') { toast(`Contacto: ${car.contact}`); return; }
  if (!mine) return; // só o dono pode alterar

  if (b.dataset.act === 'edit') openForm(car);
  if (b.dataset.act === 'sold') { api.update(car.id, { sold: !car.sold }); render(); }
  if (b.dataset.act === 'del' && confirm('Eliminar este anúncio? Esta ação não pode ser desfeita.')) {
    api.remove(car.id); render(); toast('Anúncio eliminado.');
  }
});

$('filters').addEventListener('input', render);
$('filters').addEventListener('submit', (e) => e.preventDefault());
$('btn-new').addEventListener('click', () => openForm());
$('btn-mine').addEventListener('click', () => {
  onlyMine = !onlyMine;
  $('btn-mine').textContent = onlyMine ? 'Ver todos' : 'Os meus anúncios';
  render();
});
$('btn-logout').addEventListener('click', () => {
  try { localStorage.removeItem(USER_KEY); } catch (e) { /* ignora */ }
  user = null; onlyMine = false;
  $('btn-mine').textContent = 'Os meus anúncios';
  renderUser(); render();
});

renderUser();
render();