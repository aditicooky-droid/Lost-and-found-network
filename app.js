// ── CURSOR ──
const blob = document.getElementById('cursorBlob');
document.addEventListener('mousemove', e => {
  blob.style.left = e.clientX + 'px';
  blob.style.top  = e.clientY + 'px';
});
document.addEventListener('mousedown', () => {
  blob.style.width  = '44px';
  blob.style.height = '44px';
  blob.style.opacity = '1';
});
document.addEventListener('mouseup', () => {
  blob.style.width  = '28px';
  blob.style.height = '28px';
  blob.style.opacity = '0.7';
});

// ── STATE ──
const STORAGE_KEYS = { ITEMS: 'foundit_items', USERS: 'foundit_users', SESSION: 'foundit_session' };

let state = {
  items: JSON.parse(localStorage.getItem(STORAGE_KEYS.ITEMS) || '[]'),
  users: JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  session: JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION) || 'null'),
  activeItemId: null,
};

function save() {
  localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(state.items));
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(state.users));
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.session));
}

// ── SEED DATA ──
if (state.items.length === 0) {
  state.items = [
    { id: uid(), type: 'lost',  title: 'Black Samsung Galaxy S23', category: 'electronics', location: 'Library', desc: 'Lost near the reading area. Has a cracked screen protector and a red case.', date: '2025-04-28', contact: 'rahul.s@campus.edu', status: 'open', postedBy: 'Rahul S', postedAt: Date.now() - 86400000*2 },
    { id: uid(), type: 'found', title: 'Yellow Water Bottle (Cirkul)', category: 'accessories', location: 'Cafeteria', desc: 'Found on table 7. Blue lid, stickers on the side.', date: '2025-04-29', contact: 'priya.m@campus.edu', status: 'open', postedBy: 'Priya M', postedAt: Date.now() - 86400000 },
    { id: uid(), type: 'lost',  title: 'Student ID Card — Ananya Roy', category: 'id-cards', location: 'Main Gate', desc: 'Lost my ID near the main gate security. Has my photo and roll number B22CS042.', date: '2025-04-30', contact: 'ananya.r@campus.edu', status: 'resolved', postedBy: 'Ananya R', postedAt: Date.now() - 86400000*3 },
    { id: uid(), type: 'found', title: 'Set of 3 Keys (Keychain)', category: 'keys', location: 'Hostel Block A', desc: 'Found in the common room, has a tiny blue cap keychain attached.', date: '2025-05-01', contact: 'dev.k@campus.edu', status: 'open', postedBy: 'Dev K', postedAt: Date.now() - 3600000*5 },
    { id: uid(), type: 'lost',  title: 'Apple AirPods Pro (2nd gen)', category: 'electronics', location: 'Lecture Hall 1', desc: 'Left them after the 3pm CS lecture. White case with a small scratch on it.', date: '2025-05-02', contact: 'meera.p@campus.edu', status: 'open', postedBy: 'Meera P', postedAt: Date.now() - 3600000*2 },
    { id: uid(), type: 'found', title: 'Navy Blue Hoodie (XL)', category: 'clothing', location: 'Sports Complex', desc: 'Found in the gym changing room. No name inside but has "NIT" written on it.', date: '2025-05-03', contact: 'arjun.t@campus.edu', status: 'open', postedBy: 'Arjun T', postedAt: Date.now() - 7200000 },
  ];
  save();
}

function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

const CAT_EMOJI = {
  electronics: '📱', clothing: '👕', accessories: '👜',
  books: '📚', 'id-cards': '💳', keys: '🔑', other: '📦', '': '📦'
};

// ── PAGE NAVIGATION ──
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => {
    p.classList.toggle('active', p.id === 'page-' + id);
    p.classList.toggle('hidden', p.id !== 'page-' + id);
  });
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === id);
  });
  if (id === 'home')   renderHome();
  if (id === 'browse') renderBrowse();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-page]');
  if (el) { e.preventDefault(); showPage(el.dataset.page); }
});

// ── AUTH ──
function updateAuthUI() {
  const { session } = state;
  document.getElementById('navAuth').classList.toggle('hidden', !!session);
  document.getElementById('userMenu').classList.toggle('hidden', !session);
  if (session) document.getElementById('userNameDisplay').textContent = '✦ ' + session.name.split(' ')[0];
}

function openAuth(mode = 'login') {
  document.getElementById('authOverlay').classList.remove('hidden');
  document.getElementById('loginForm').classList.toggle('hidden', mode !== 'login');
  document.getElementById('signupForm').classList.toggle('hidden', mode !== 'signup');
}
function closeAuth() { document.getElementById('authOverlay').classList.add('hidden'); }

document.getElementById('loginBtn').addEventListener('click', () => openAuth('login'));
document.getElementById('signupBtn').addEventListener('click', () => openAuth('signup'));
document.getElementById('authClose').addEventListener('click', closeAuth);
document.getElementById('authOverlay').addEventListener('click', e => { if (e.target === e.currentTarget) closeAuth(); });
document.getElementById('switchToSignup').addEventListener('click', e => { e.preventDefault(); openAuth('signup'); });
document.getElementById('switchToLogin').addEventListener('click', e => { e.preventDefault(); openAuth('login'); });

document.getElementById('doLogin').addEventListener('click', () => {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  const user  = state.users.find(u => u.email === email && u.password === pass);
  const err   = document.getElementById('loginError');
  if (!user) { err.classList.remove('hidden'); return; }
  err.classList.add('hidden');
  state.session = { id: user.id, name: user.name, email: user.email };
  save(); updateAuthUI(); closeAuth();
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
});

document.getElementById('doSignup').addEventListener('click', () => {
  const name  = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pass  = document.getElementById('signupPassword').value;
  const err   = document.getElementById('signupError');
  if (!name || !email || !pass) { err.textContent = '❌ please fill in all fields'; err.classList.remove('hidden'); return; }
  if (pass.length < 6) { err.textContent = '❌ password must be at least 6 characters'; err.classList.remove('hidden'); return; }
  if (state.users.find(u => u.email === email)) { err.textContent = '❌ email already registered'; err.classList.remove('hidden'); return; }
  err.classList.add('hidden');
  const user = { id: uid(), name, email, password: pass };
  state.users.push(user);
  state.session = { id: user.id, name: user.name, email: user.email };
  save(); updateAuthUI(); closeAuth();
  ['signupName','signupEmail','signupPassword'].forEach(id => document.getElementById(id).value = '');
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  state.session = null; save(); updateAuthUI();
});

// ── POST ITEM ──
document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('postType').value = btn.dataset.type;
  });
});

document.getElementById('heroPostBtn').addEventListener('click', () => {
  if (!state.session) { openAuth('login'); return; }
  showPage('post');
});

document.getElementById('submitPost').addEventListener('click', () => {
  if (!state.session) { openAuth('login'); return; }
  const title    = document.getElementById('postTitle').value.trim();
  const category = document.getElementById('postCategory').value;
  const location = document.getElementById('postLocation').value;
  const desc     = document.getElementById('postDesc').value.trim();
  const date     = document.getElementById('postDate').value;
  const contact  = document.getElementById('postContact').value.trim();
  const type     = document.getElementById('postType').value;
  if (!title || !category || !location || !desc || !contact) { alert('please fill in all required fields ✦'); return; }
  const item = { id: uid(), type, title, category, location, desc, date: date || new Date().toISOString().slice(0,10), contact, status: 'open', postedBy: state.session.name, postedAt: Date.now() };
  state.items.unshift(item);
  save();
  document.getElementById('postFormBody').classList.add('hidden');
  document.getElementById('formSuccess').classList.remove('hidden');
  ['postTitle','postDesc','postDate','postContact'].forEach(id => document.getElementById(id).value = '');
  document.getElementById('postCategory').value = '';
  document.getElementById('postLocation').value = '';
  document.getElementById('postType').value = 'lost';
  document.querySelectorAll('.toggle-btn').forEach((b,i) => b.classList.toggle('active', i===0));
});

document.querySelectorAll('[data-page="browse"]').forEach(el => {
  el.addEventListener('click', () => {
    document.getElementById('postFormBody').classList.remove('hidden');
    document.getElementById('formSuccess').classList.add('hidden');
  });
});

// ── RENDER CARD ──
function renderCard(item) {
  const div = document.createElement('div');
  div.className = 'item-card';
  div.innerHTML = `
    <div class="card-top">
      <div class="card-badges">
        <span class="badge badge-${item.type}">${item.type === 'lost' ? '😢 lost' : '🎉 found'}</span>
        <span class="badge badge-${item.status}">${item.status === 'resolved' ? '✅ resolved' : '🟢 open'}</span>
      </div>
      <span class="card-cat">${CAT_EMOJI[item.category] || '📦'}</span>
    </div>
    <div class="card-title">${item.title}</div>
    <div class="card-desc">${item.desc}</div>
    <div class="card-meta">
      <span>📍 ${item.location}</span>
      <span>📅 ${item.date}</span>
      <span>👤 ${item.postedBy}</span>
    </div>
    <button class="btn-neon card-btn" data-id="${item.id}">view details →</button>
  `;
  div.querySelector('.card-btn').addEventListener('click', () => openItemModal(item.id));
  return div;
}

// ── RENDER HOME ──
function renderHome() {
  const el = document.getElementById('recentItems');
  el.innerHTML = '';
  [...state.items].sort((a,b) => b.postedAt - a.postedAt).slice(0, 6).forEach(item => el.appendChild(renderCard(item)));
  animateCount('totalItems', state.items.length);
  animateCount('resolvedItems', state.items.filter(i => i.status === 'resolved').length);
  animateCount('totalUsers', state.users.length + 12);
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 30);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 30);
}

// ── RENDER BROWSE ──
function renderBrowse() { applyFilters(); }

function applyFilters() {
  const q    = document.getElementById('searchInput').value.toLowerCase();
  const type = document.getElementById('filterType').value;
  const cat  = document.getElementById('filterCategory').value;
  const stat = document.getElementById('filterStatus').value;
  let filtered = state.items.filter(item => {
    const matchQ    = !q || item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.location.toLowerCase().includes(q);
    const matchType = type === 'all' || item.type === type;
    const matchCat  = cat  === 'all' || item.category === cat;
    const matchStat = stat === 'all' || item.status === stat;
    return matchQ && matchType && matchCat && matchStat;
  });
  const el = document.getElementById('browseItems');
  el.innerHTML = '';
  document.getElementById('emptyState').classList.toggle('hidden', filtered.length > 0);
  document.getElementById('resultCount').textContent = filtered.length > 0 ? `✦ showing ${filtered.length} item${filtered.length !== 1 ? 's' : ''}` : '';
  filtered.sort((a,b) => b.postedAt - a.postedAt).forEach(item => el.appendChild(renderCard(item)));
}

['searchInput','filterType','filterCategory','filterStatus'].forEach(id => {
  document.getElementById(id).addEventListener('input', applyFilters);
  document.getElementById(id).addEventListener('change', applyFilters);
});

// ── ITEM MODAL ──
function openItemModal(id) {
  const item = state.items.find(i => i.id === id);
  if (!item) return;
  state.activeItemId = id;
  const isOwner = state.session && state.session.email === item.contact;
  const content = document.getElementById('modalContent');
  content.innerHTML = `
    <div class="item-detail">
      <div class="detail-meta">
        <span class="badge badge-${item.type}">${item.type === 'lost' ? '😢 lost' : '🎉 found'}</span>
        <span class="badge badge-${item.status}">${item.status === 'resolved' ? '✅ resolved' : '🟢 open'}</span>
        <span class="badge" style="background:rgba(123,47,190,0.15);color:#B57BFF;border:1px solid rgba(123,47,190,0.3)">${CAT_EMOJI[item.category]} ${item.category}</span>
      </div>
      <h2>${item.title}</h2>
      <p class="detail-desc">${item.desc}</p>
      <div class="detail-info">
        <div class="detail-row"><strong>📍 location</strong><span>${item.location}</span></div>
        <div class="detail-row"><strong>📅 date</strong><span>${item.date}</span></div>
        <div class="detail-row"><strong>👤 posted by</strong><span>${item.postedBy}</span></div>
        ${item.status === 'resolved' ? '<div class="detail-row"><strong>✅ status</strong><span style="color:var(--neon3)">This item has been reunited! 🎉</span></div>' : ''}
      </div>
      <div class="detail-resolve">
        ${item.status === 'open' ? `<button class="btn-neon" id="contactBtn">contact poster 💌</button>` : ''}
        ${isOwner && item.status === 'open' ? `<button class="btn-ghost" id="resolveBtn">mark as resolved ✓</button>` : ''}
      </div>
    </div>
  `;
  const contactBtn = content.querySelector('#contactBtn');
  if (contactBtn) contactBtn.addEventListener('click', () => openContactModal(item));
  const resolveBtn = content.querySelector('#resolveBtn');
  if (resolveBtn) resolveBtn.addEventListener('click', () => { item.status = 'resolved'; save(); closeItemModal(); renderBrowse(); renderHome(); });
  document.getElementById('modalOverlay').classList.remove('hidden');
}

function closeItemModal() { document.getElementById('modalOverlay').classList.add('hidden'); }
document.getElementById('modalClose').addEventListener('click', closeItemModal);
document.getElementById('modalOverlay').addEventListener('click', e => { if (e.target === e.currentTarget) closeItemModal(); });

// ── CONTACT MODAL ──
function openContactModal(item) {
  closeItemModal();
  document.getElementById('contactPosterEmail').textContent = `📧 poster's email: ${item.contact}`;
  if (state.session) document.getElementById('contactEmail').value = state.session.email;
  document.getElementById('contactSuccess').classList.add('hidden');
  document.getElementById('contactMessage').value = '';
  document.getElementById('contactOverlay').classList.remove('hidden');
}

document.getElementById('contactClose').addEventListener('click', () => document.getElementById('contactOverlay').classList.add('hidden'));
document.getElementById('contactOverlay').addEventListener('click', e => { if (e.target === e.currentTarget) document.getElementById('contactOverlay').classList.add('hidden'); });

document.getElementById('sendContact').addEventListener('click', () => {
  const msg   = document.getElementById('contactMessage').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  if (!msg || !email) { alert('please fill in both fields ✦'); return; }
  document.getElementById('sendContact').classList.add('hidden');
  document.getElementById('contactSuccess').classList.remove('hidden');
});

// ── INIT ──
updateAuthUI();
renderHome();
showPage('home');