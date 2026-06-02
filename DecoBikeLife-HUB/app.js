// ============================
// DecoBikeLife HUB — Core JS
// ============================

// ── ANTI-DEVTOOLS PROTECTION ──
(function() {
  const threshold = 160;
  const detectDevTools = () => {
    if (window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold) {
      document.body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;background:#080808;color:#ff4500;font-family:monospace;font-size:1.5rem;text-align:center;padding:2rem;">⚠️ ACCÈS RESTREINT<br><span style="font-size:0.9rem;color:#888;margin-top:1rem;display:block;">Les outils de développement sont désactivés sur ce site.</span></div>';
    }
  };
  setInterval(detectDevTools, 1000);

  // Disable right-click
  document.addEventListener('contextmenu', e => e.preventDefault());

  // Disable F12, Ctrl+Shift+I, Ctrl+U
  document.addEventListener('keydown', e => {
    if (e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I','J','C'].includes(e.key)) ||
        (e.ctrlKey && e.key === 'U')) {
      e.preventDefault();
      toast('⛔ Action non autorisée', 'error');
    }
  });
})();

// ── STORAGE HELPERS ──
const DB = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem(k)
};

// ── INITIAL DATA SETUP ──
function initDB() {
  if (!DB.get('users')) {
    DB.set('users', []);
  }
  if (!DB.get('logs')) {
    DB.set('logs', []);
  }
  if (!DB.get('messages')) {
    DB.set('messages', []);
  }
  if (!DB.get('admin')) {
    DB.set('admin', {
      username: 'Fifouz45',
      password: 'Nizouzdu59260.',
      email: 'admin@decobikelife.fr'
    });
  }
}

// ── LOGGING ──
function addLog(type, user, detail, ip) {
  const logs = DB.get('logs') || [];
  logs.unshift({
    id: Date.now(),
    time: new Date().toISOString(),
    type,
    user: user || 'Anonymous',
    detail: detail || '',
    ip: ip || generateFakeIP()
  });
  if (logs.length > 500) logs.splice(500);
  DB.set('logs', logs);
}

function generateFakeIP() {
  return `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`;
}

// ── TOAST ──
function toast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const icons = { success: '✅', error: '❌', info: '⚡' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => el.style.opacity = '0', 3000);
  setTimeout(() => el.remove(), 3400);
}

// ── CURRENT USER ──
let currentUser = null;
let isAdmin = false;

function getCurrentUser() {
  const stored = DB.get('currentUser');
  if (!stored) return null;
  const users = DB.get('users') || [];
  return users.find(u => u.id === stored.id) || null;
}

// ── PAGE ROUTING ──
const pages = ['home', 'vip', 'terms', 'dashboard', 'admin'];

function showPage(page) {
  pages.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) {
      el.classList.remove('page-active');
      el.classList.add('page-hidden');
    }
  });
  const target = document.getElementById('page-' + page);
  if (target) {
    target.classList.remove('page-hidden');
    target.classList.add('page-active');
    window.scrollTo(0, 0);
  }

  // Update active nav
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active-link', a.dataset.page === page);
  });
}

// ── NAVIGATION ──
window.navigate = function(page) {
  currentUser = getCurrentUser();
  const admin = DB.get('admin');

  if (page === 'admin') {
    if (!isAdmin) {
      toast('⛔ Accès refusé', 'error');
      return;
    }
    showPage('admin');
    renderAdmin('overview');
    return;
  }

  if (page === 'dashboard') {
    if (!currentUser) {
      openModal('login');
      return;
    }
    showPage('dashboard');
    renderDashboard();
    return;
  }

  showPage(page);
  if (page === 'home') renderParticles();
};

// ── AUTH MODALS ──
window.openModal = function(type) {
  const overlay = document.getElementById('modalOverlay');
  const loginForm = document.getElementById('formLogin');
  const registerForm = document.getElementById('formRegister');

  overlay.classList.add('active');

  if (type === 'login') {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
  } else {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
  }
};

window.closeModal = function() {
  document.getElementById('modalOverlay').classList.remove('active');
  clearFormErrors();
};

function clearFormErrors() {
  document.querySelectorAll('.form-error, .form-success').forEach(el => el.classList.remove('visible'));
}

// ── REGISTER ──
window.handleRegister = function() {
  clearFormErrors();
  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errEl = document.getElementById('reg-error');

  if (!username || !email || !password || !confirm) {
    errEl.textContent = 'Tous les champs sont obligatoires.';
    errEl.classList.add('visible');
    return;
  }

  if (username.length < 3) {
    errEl.textContent = 'Le nom d\'utilisateur doit faire au moins 3 caractères.';
    errEl.classList.add('visible');
    return;
  }

  if (password.length < 6) {
    errEl.textContent = 'Le mot de passe doit faire au moins 6 caractères.';
    errEl.classList.add('visible');
    return;
  }

  if (password !== confirm) {
    errEl.textContent = 'Les mots de passe ne correspondent pas.';
    errEl.classList.add('visible');
    return;
  }

  const users = DB.get('users') || [];
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    errEl.textContent = 'Ce nom d\'utilisateur est déjà pris.';
    errEl.classList.add('visible');
    return;
  }

  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    errEl.textContent = 'Cet email est déjà utilisé.';
    errEl.classList.add('visible');
    return;
  }

  const admin = DB.get('admin');
  if (username.toLowerCase() === admin.username.toLowerCase()) {
    errEl.textContent = 'Ce nom d\'utilisateur est réservé.';
    errEl.classList.add('visible');
    return;
  }

  const newUser = {
    id: 'usr_' + Date.now(),
    username,
    email,
    password: btoa(password),
    createdAt: new Date().toISOString(),
    vip: null,
    vipExpiry: null,
    vipPlan: null,
    ip: generateFakeIP(),
    banned: false,
    lastLogin: null
  };

  users.push(newUser);
  DB.set('users', users);

  addLog('register', username, 'Nouveau compte créé', newUser.ip);

  document.getElementById('reg-success').textContent = '✅ Compte créé ! Connexion en cours...';
  document.getElementById('reg-success').classList.add('visible');

  setTimeout(() => {
    loginUser(newUser);
    closeModal();
    toast('🎉 Bienvenue ' + username + ' !', 'success');
    navigate('dashboard');
  }, 1200);
};

// ── LOGIN ──
window.handleLogin = function() {
  clearFormErrors();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');

  if (!username || !password) {
    errEl.textContent = 'Veuillez remplir tous les champs.';
    errEl.classList.add('visible');
    return;
  }

  // Check admin
  const admin = DB.get('admin');
  if (username === admin.username && password === admin.password) {
    isAdmin = true;
    currentUser = { username: admin.username, id: 'admin', isAdmin: true };
    DB.set('currentUser', { id: 'admin', isAdmin: true });
    addLog('login', username, 'Connexion Admin', '127.0.0.1');
    closeModal();
    toast('👑 Connexion Admin réussie', 'success');
    updateNavAuth();
    setTimeout(() => navigate('admin'), 300);
    return;
  }

  const users = DB.get('users') || [];
  const user = users.find(u =>
    u.username.toLowerCase() === username.toLowerCase() &&
    u.password === btoa(password)
  );

  if (!user) {
    addLog('error', username, 'Échec de connexion - mauvais identifiants');
    errEl.textContent = 'Identifiants incorrects.';
    errEl.classList.add('visible');
    return;
  }

  if (user.banned) {
    errEl.textContent = '🚫 Votre compte a été banni. Contactez le support.';
    errEl.classList.add('visible');
    return;
  }

  // Update last login
  const idx = users.findIndex(u => u.id === user.id);
  users[idx].lastLogin = new Date().toISOString();
  users[idx].ip = generateFakeIP();
  DB.set('users', users);

  loginUser(user);
  addLog('login', username, 'Connexion réussie', user.ip);

  closeModal();
  toast('🔥 Connexion réussie ! Salut ' + user.username, 'success');
  updateNavAuth();
  navigate('dashboard');
};

function loginUser(user) {
  currentUser = user;
  DB.set('currentUser', { id: user.id });
}

// ── LOGOUT ──
window.handleLogout = function() {
  if (currentUser) addLog('logout', currentUser.username, 'Déconnexion');
  currentUser = null;
  isAdmin = false;
  DB.del('currentUser');
  updateNavAuth();
  toast('👋 Déconnecté', 'info');
  navigate('home');
};

// ── UPDATE NAV ──
function updateNavAuth() {
  const btnLogin = document.getElementById('navLoginBtn');
  const btnDash = document.getElementById('navDashBtn');
  const btnLogout = document.getElementById('navLogoutBtn');
  const btnAdmin = document.getElementById('navAdminBtn');

  currentUser = getCurrentUser();
  const storedSession = DB.get('currentUser');

  if (storedSession && storedSession.id === 'admin') {
    isAdmin = true;
    if (btnLogin) btnLogin.style.display = 'none';
    if (btnDash) btnDash.style.display = 'none';
    if (btnLogout) btnLogout.style.display = 'inline-flex';
    if (btnAdmin) btnAdmin.style.display = 'inline-flex';
  } else if (currentUser) {
    if (btnLogin) btnLogin.style.display = 'none';
    if (btnDash) btnDash.style.display = 'inline-flex';
    if (btnLogout) btnLogout.style.display = 'inline-flex';
    if (btnAdmin) btnAdmin.style.display = 'none';
  } else {
    if (btnLogin) btnLogin.style.display = 'inline-flex';
    if (btnDash) btnDash.style.display = 'none';
    if (btnLogout) btnLogout.style.display = 'none';
    if (btnAdmin) btnAdmin.style.display = 'none';
  }
}

// ── DASHBOARD RENDER ──
function renderDashboard() {
  currentUser = getCurrentUser();
  if (!currentUser) { navigate('home'); return; }

  const vipInfo = getVipInfo(currentUser);

  document.getElementById('dash-username').textContent = currentUser.username;
  document.getElementById('dash-initial').textContent = currentUser.username[0].toUpperCase();

  const vipBadge = document.getElementById('dash-vip-badge');
  if (currentUser.vip && (!currentUser.vipExpiry || new Date(currentUser.vipExpiry) > new Date())) {
    vipBadge.className = 'vip-badge active-vip';
    vipBadge.textContent = '👑 VIP ' + (currentUser.vipPlan || '');
  } else {
    vipBadge.className = 'vip-badge no-vip';
    vipBadge.textContent = 'Pas de VIP';
  }

  document.getElementById('stat-member-since').textContent = formatDate(currentUser.createdAt);
  document.getElementById('stat-vip-status').textContent = vipInfo.status;
  document.getElementById('stat-vip-status').className = 'dash-card-value ' + (currentUser.vip ? 'gold' : 'highlight');
  document.getElementById('stat-days-left').textContent = vipInfo.daysLeft;
  document.getElementById('stat-days-left').className = 'dash-card-value ' + (vipInfo.daysLeft === '∞' ? 'gold' : 'green');

  // Messages
  renderUserMessages();

  // VIP section
  const vipSection = document.getElementById('dash-vip-section');
  if (currentUser.vip) {
    vipSection.innerHTML = `
      <div style="background:rgba(255,215,0,0.08);border:1px solid rgba(255,215,0,0.3);border-radius:8px;padding:1.5rem;">
        <div style="font-family:'Orbitron',sans-serif;font-size:0.9rem;color:var(--vip-gold);margin-bottom:0.5rem;">👑 VIP ACTIF — ${currentUser.vipPlan}</div>
        <p style="font-size:0.85rem;color:var(--text-muted);">Tu as accès à tous les avantages VIP. ${vipInfo.daysLeft !== '∞' ? 'Il te reste <strong style="color:var(--accent)">' + vipInfo.daysLeft + ' jours</strong>.' : 'Accès <strong style="color:var(--vip-gold)">Lifetime</strong> 🔥'}</p>
      </div>`;
  } else {
    vipSection.innerHTML = `
      <div style="text-align:center;padding:2rem;background:var(--bg-card);border:1px dashed var(--border);border-radius:8px;">
        <div style="font-size:2.5rem;margin-bottom:1rem;">💎</div>
        <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:1.5rem;">Tu n'as pas encore de VIP. Passe VIP pour accéder à tous les avantages exclusifs !</p>
        <button class="btn btn-gold" onclick="navigate('vip')">Obtenir le VIP ▸</button>
      </div>`;
  }
}

function renderUserMessages() {
  const messages = DB.get('messages') || [];
  const userMsgs = messages.filter(m => m.to === currentUser.id || m.to === 'all');
  const container = document.getElementById('dash-messages');

  if (userMsgs.length === 0) {
    container.innerHTML = '<p style="color:var(--text-dim);font-size:0.85rem;text-align:center;padding:2rem;">Aucun message pour l\'instant.</p>';
    return;
  }

  container.innerHTML = userMsgs.map(m => `
    <div class="message-item ${m.read ? '' : 'unread'}">
      <div class="message-from">
        <span>👑 ${m.from || 'Admin'}</span>
        <span class="msg-admin-tag">ADMIN</span>
      </div>
      <div class="message-text">${m.content}</div>
      <div class="message-date">${formatDateFull(m.createdAt)}</div>
    </div>`).join('');
}

function getVipInfo(user) {
  if (!user.vip) return { status: 'Aucun', daysLeft: '—' };
  if (!user.vipExpiry) return { status: 'Lifetime', daysLeft: '∞' };
  const expiry = new Date(user.vipExpiry);
  const now = new Date();
  if (expiry < now) return { status: 'Expiré', daysLeft: '0' };
  const days = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
  return { status: user.vipPlan, daysLeft: days.toString() };
}

// ── ADMIN PANEL ──
function renderAdmin(section) {
  const content = document.getElementById('adminContent');
  document.querySelectorAll('.admin-nav button').forEach(b => b.classList.remove('active'));
  const btn = document.querySelector(`.admin-nav button[data-section="${section}"]`);
  if (btn) btn.classList.add('active');

  switch(section) {
    case 'overview': renderAdminOverview(content); break;
    case 'users': renderAdminUsers(content); break;
    case 'logs': renderAdminLogs(content); break;
    case 'messages': renderAdminMessages(content); break;
    default: renderAdminOverview(content);
  }
}

window.renderAdminSection = function(section) { renderAdmin(section); };

function renderAdminOverview(container) {
  const users = DB.get('users') || [];
  const logs = DB.get('logs') || [];
  const vipUsers = users.filter(u => u.vip && (!u.vipExpiry || new Date(u.vipExpiry) > new Date()));
  const todayLogs = logs.filter(l => new Date(l.time).toDateString() === new Date().toDateString());

  container.innerHTML = `
    <div class="admin-panel-title">Vue d'ensemble</div>
    <div class="admin-panel-sub">Tableau de bord général de DecoBikeLife HUB</div>

    <div class="admin-stats-grid">
      <div class="admin-stat-card">
        <div class="label">👥 MEMBRES</div>
        <div class="value" style="color:var(--primary)">${users.length}</div>
      </div>
      <div class="admin-stat-card">
        <div class="label">👑 VIP ACTIFS</div>
        <div class="value" style="color:var(--vip-gold)">${vipUsers.length}</div>
      </div>
      <div class="admin-stat-card">
        <div class="label">📋 LOGS AUJOURD'HUI</div>
        <div class="value" style="color:var(--success)">${todayLogs.length}</div>
      </div>
      <div class="admin-stat-card">
        <div class="label">🚫 BANNIS</div>
        <div class="value" style="color:var(--danger)">${users.filter(u => u.banned).length}</div>
      </div>
    </div>

    <div class="section-h2">📊 Activité récente</div>
    <div class="admin-table-wrap">
      ${renderLogsTable((DB.get('logs') || []).slice(0, 8))}
    </div>`;
}

function renderAdminUsers(container) {
  const users = DB.get('users') || [];
  container.innerHTML = `
    <div class="admin-panel-title">Gestion des membres</div>
    <div class="admin-panel-sub">Voir, gérer et modifier les comptes utilisateurs</div>

    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Utilisateur</th>
            <th>Email</th>
            <th>IP</th>
            <th>VIP</th>
            <th>Expiration</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${users.length === 0 ? '<tr><td colspan="7" style="text-align:center;color:var(--text-dim);padding:2rem;">Aucun membre enregistré</td></tr>' :
          users.map(u => `
            <tr>
              <td><strong style="color:var(--text)">${u.username}</strong><br><span style="font-size:0.7rem;color:var(--text-dim);font-family:monospace">${u.id}</span></td>
              <td>${u.email}</td>
              <td><span style="font-family:'Share Tech Mono',monospace;font-size:0.75rem;color:var(--text-dim)">${u.ip || '—'}</span></td>
              <td>${u.vip ? `<span class="status-badge status-vip">👑 ${u.vipPlan || 'VIP'}</span>` : '<span style="color:var(--text-dim);font-size:0.8rem;">Aucun</span>'}</td>
              <td><span style="font-size:0.8rem;color:var(--text-muted)">${u.vipExpiry ? formatDate(u.vipExpiry) : (u.vip ? '♾️ Lifetime' : '—')}</span></td>
              <td>${u.banned ? '<span class="status-badge status-banned">Banni</span>' : '<span class="status-badge status-active">Actif</span>'}</td>
              <td>
                <div class="admin-actions">
                  <button class="btn btn-sm btn-outline" onclick="adminGrantVip('${u.id}')">👑 VIP</button>
                  <button class="btn btn-sm btn-outline" onclick="adminBanUser('${u.id}', ${u.banned})">${u.banned ? '✅ Dé-ban' : '🚫 Ban'}</button>
                  <button class="btn btn-sm btn-outline" onclick="adminDeleteUser('${u.id}')">🗑️</button>
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function renderAdminLogs(container) {
  const logs = DB.get('logs') || [];
  container.innerHTML = `
    <div class="admin-panel-title">Journaux d'activité</div>
    <div class="admin-panel-sub">${logs.length} entrées au total</div>
    <div class="admin-table-wrap">
      ${logs.length === 0 ? '<div style="text-align:center;color:var(--text-dim);padding:3rem;">Aucun log disponible</div>' :
      logs.map(l => `
        <div class="log-entry">
          <span class="log-time">${formatDateFull(l.time)}</span>
          <span class="log-type-${l.type}">[${l.type.toUpperCase()}]</span>
          <span>${l.user} — ${l.detail} <span style="color:var(--text-dim);font-size:0.7rem;">(${l.ip})</span></span>
        </div>`).join('')}
    </div>`;
}

function renderAdminMessages(container) {
  const users = DB.get('users') || [];
  const messages = DB.get('messages') || [];

  container.innerHTML = `
    <div class="admin-panel-title">Messages privés</div>
    <div class="admin-panel-sub">Envoyer des messages aux membres</div>

    <div class="compose-form" style="margin-bottom:2rem;">
      <div class="section-h2">✉️ Composer un message</div>
      <div class="form-group" style="margin-bottom:1rem;">
        <label class="form-label">Destinataire</label>
        <select class="form-input" id="msg-to">
          <option value="all">📢 Tout le monde</option>
          ${users.map(u => `<option value="${u.id}">${u.username}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Message</label>
        <textarea id="msg-content" placeholder="Écris ton message ici..."></textarea>
      </div>
      <button class="btn btn-primary" onclick="adminSendMessage()">Envoyer ▸</button>
    </div>

    <div class="section-h2">📨 Messages envoyés (${messages.length})</div>
    <div class="messages-list">
      ${messages.length === 0 ? '<p style="color:var(--text-dim);text-align:center;padding:2rem;">Aucun message envoyé</p>' :
      messages.map(m => `
        <div class="message-item">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
            <span style="font-size:0.8rem;color:var(--primary);font-family:'Orbitron',sans-serif;">À: ${m.to === 'all' ? '📢 Tout le monde' : (users.find(u => u.id === m.to)?.username || m.to)}</span>
            <button onclick="deleteMessage('${m.id}')" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:0.8rem;">🗑️</button>
          </div>
          <div class="message-text">${m.content}</div>
          <div class="message-date">${formatDateFull(m.createdAt)}</div>
        </div>`).join('')}
    </div>`;
}

function renderLogsTable(logs) {
  if (logs.length === 0) return '<div style="text-align:center;color:var(--text-dim);padding:2rem;">Aucune activité</div>';
  return logs.map(l => `
    <div class="log-entry">
      <span class="log-time">${formatDateFull(l.time)}</span>
      <span class="log-type-${l.type}">[${l.type.toUpperCase()}]</span>
      <span>${l.user} — ${l.detail}</span>
    </div>`).join('');
}

// ── ADMIN ACTIONS ──
window.adminGrantVip = function(userId) {
  const plan = prompt('Plan VIP:\n1 = Mensuel (1 mois)\n2 = Trimestriel (3 mois)\n3 = Annuel (1 an)\n4 = Lifetime\n\nEntre le numéro:');
  if (!plan) return;

  const plans = {
    '1': { name: 'Mensuel', months: 1, price: '5.99' },
    '2': { name: 'Trimestriel', months: 3, price: '13.99' },
    '3': { name: 'Annuel', months: 12, price: '20.00' },
    '4': { name: 'Lifetime', months: null, price: '40.00' }
  };

  const selected = plans[plan];
  if (!selected) { toast('Plan invalide', 'error'); return; }

  const users = DB.get('users') || [];
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;

  users[idx].vip = true;
  users[idx].vipPlan = selected.name;
  users[idx].vipExpiry = selected.months ? new Date(Date.now() + selected.months * 30 * 24 * 60 * 60 * 1000).toISOString() : null;
  DB.set('users', users);

  addLog('purchase', users[idx].username, `VIP ${selected.name} accordé par l'admin`);
  toast(`✅ VIP ${selected.name} accordé à ${users[idx].username}`, 'success');
  renderAdmin('users');
};

window.adminBanUser = function(userId, isBanned) {
  const users = DB.get('users') || [];
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;

  users[idx].banned = !isBanned;
  DB.set('users', users);

  addLog(isBanned ? 'login' : 'error', users[idx].username, isBanned ? 'Compte dé-banni' : 'Compte banni');
  toast(`${isBanned ? '✅ Dé-banni' : '🚫 Banni'} : ${users[idx].username}`, isBanned ? 'success' : 'error');
  renderAdmin('users');
};

window.adminDeleteUser = function(userId) {
  if (!confirm('Supprimer définitivement ce compte ?')) return;
  const users = DB.get('users') || [];
  const user = users.find(u => u.id === userId);
  DB.set('users', users.filter(u => u.id !== userId));
  addLog('error', user?.username || userId, 'Compte supprimé par l\'admin');
  toast('🗑️ Compte supprimé', 'info');
  renderAdmin('users');
};

window.adminSendMessage = function() {
  const to = document.getElementById('msg-to').value;
  const content = document.getElementById('msg-content').value.trim();
  if (!content) { toast('Message vide', 'error'); return; }

  const messages = DB.get('messages') || [];
  messages.unshift({
    id: 'msg_' + Date.now(),
    from: 'Admin DecoBikeLife',
    to,
    content,
    createdAt: new Date().toISOString(),
    read: false
  });
  DB.set('messages', messages);
  addLog('login', 'Admin', 'Message envoyé à ' + (to === 'all' ? 'tout le monde' : to));
  toast('✅ Message envoyé !', 'success');
  renderAdmin('messages');
};

window.deleteMessage = function(msgId) {
  const messages = (DB.get('messages') || []).filter(m => m.id !== msgId);
  DB.set('messages', messages);
  toast('🗑️ Message supprimé', 'info');
  renderAdmin('messages');
};

// ── VIP PURCHASE (PayPal redirect) ──
const PAYPAL_ME = 'https://paypal.me/AdilSAIDI682';

const vipPlans = {
  monthly:   { name: 'Mensuel',      price: '5.99',  label: 'VIP Mensuel' },
  quarterly: { name: 'Trimestriel',  price: '13.99', label: 'VIP 3 Mois' },
  annual:    { name: 'Annuel',       price: '20.00', label: 'VIP Annuel' },
  lifetime:  { name: 'Lifetime',     price: '40.00', label: 'VIP Lifetime' }
};

window.purchaseVip = function(plan) {
  currentUser = getCurrentUser();
  if (!currentUser) {
    openModal('login');
    toast('Connecte-toi pour acheter le VIP', 'info');
    return;
  }

  const p = vipPlans[plan];
  if (!p) return;

  // paypal.me/AdilSAIDI682/MONTANT — montant pré-rempli automatiquement
  const paypalUrl = `${PAYPAL_ME}/${p.price}EUR`;

  // Affiche la popup de confirmation avec les infos à mettre en note PayPal
  showPaypalModal(plan, p, paypalUrl);
};

// Handle PayPal return
function showPaypalModal(plan, p, paypalUrl) {
  // Remove existing if any
  const existing = document.getElementById('paypalConfirmModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.id = 'paypalConfirmModal';
  modal.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.88);backdrop-filter:blur(12px);
    z-index:99999;display:flex;align-items:center;justify-content:center;padding:1rem;
    animation:fadeIn 0.2s ease;
  `;

  modal.innerHTML = `
    <div style="
      background:#0f0f0f;border:1px solid rgba(255,69,0,0.5);border-radius:12px;
      padding:2rem;max-width:420px;width:100%;box-shadow:0 0 60px rgba(255,69,0,0.2);
      position:relative;
    ">
      <div style="position:absolute;top:0;left:20%;right:20%;height:1px;background:linear-gradient(90deg,transparent,#ff4500,transparent);"></div>

      <div style="text-align:center;margin-bottom:1.5rem;">
        <div style="font-size:3rem;margin-bottom:0.5rem;">💳</div>
        <div style="font-family:'Orbitron',sans-serif;font-size:1.1rem;font-weight:700;color:#e8e8e8;margin-bottom:0.3rem;">
          Confirmer l'achat VIP
        </div>
        <div style="font-size:0.85rem;color:#888;">Plan <strong style="color:#ff4500">${p.name}</strong> — <strong style="color:#ffd700">${p.price}€</strong></div>
      </div>

      <div style="background:rgba(255,215,0,0.07);border:1px solid rgba(255,215,0,0.25);border-radius:8px;padding:1.2rem;margin-bottom:1.5rem;">
        <div style="font-size:0.8rem;font-weight:700;color:#ffd700;letter-spacing:1px;margin-bottom:0.8rem;">📌 IMPORTANT — LIS AVANT DE PAYER</div>
        <div style="font-size:0.85rem;color:#aaa;line-height:1.7;">
          1. Tu vas être redirigé vers PayPal<br>
          2. Le montant <strong style="color:#ffd700">${p.price}€</strong> est pré-rempli<br>
          3. Dans la note PayPal, écris :<br>
          <div style="background:rgba(0,0,0,0.4);border:1px dashed rgba(255,69,0,0.3);border-radius:4px;padding:8px 12px;margin-top:6px;font-family:'Share Tech Mono',monospace;font-size:0.8rem;color:#ff8c00;">
            VIP ${p.name} — ${currentUser.username}
          </div>
          4. Une fois payé, reviens ici et clique <strong style="color:#00ff88">"J'ai payé"</strong>
        </div>
      </div>

      <div style="display:flex;gap:0.8rem;flex-direction:column;">
        <button onclick="
          window.open('${paypalUrl}', '_blank');
          document.getElementById('paypalConfirmModal').querySelector('.paid-btn').style.display='flex';
          this.style.opacity='0.5';this.style.pointerEvents='none';
          this.textContent='✅ PayPal ouvert — reviens ici après le paiement';
        " style="
          background:linear-gradient(135deg,#003087,#009cde);color:white;border:none;
          border-radius:6px;padding:13px;font-size:0.95rem;font-weight:700;cursor:pointer;
          font-family:'Rajdhani',sans-serif;letter-spacing:1px;transition:all 0.3s;
          display:flex;align-items:center;justify-content:center;gap:8px;
        ">
          💳 Payer ${p.price}€ sur PayPal
        </button>

        <button class="paid-btn" onclick="confirmPaypalPaid('${plan}')" style="
          display:none;background:linear-gradient(135deg,#00cc6a,#009950);color:white;
          border:none;border-radius:6px;padding:13px;font-size:0.95rem;font-weight:700;
          cursor:pointer;font-family:'Rajdhani',sans-serif;letter-spacing:1px;
          align-items:center;justify-content:center;gap:8px;
        ">
          ✅ J'ai payé — Activer mon VIP
        </button>

        <button onclick="document.getElementById('paypalConfirmModal').remove()" style="
          background:transparent;color:#666;border:1px solid rgba(255,255,255,0.1);
          border-radius:6px;padding:10px;font-size:0.85rem;cursor:pointer;
          font-family:'Rajdhani',sans-serif;
        ">Annuler</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
}

window.confirmPaypalPaid = function(plan) {
  const p = vipPlans[plan];
  if (!p || !currentUser) return;

  const users = DB.get('users') || [];
  const idx = users.findIndex(u => u.id === currentUser.id);
  if (idx === -1) return;

  users[idx].vip = true;
  users[idx].vipPlan = p.name;

  if (plan === 'lifetime') {
    users[idx].vipExpiry = null;
  } else {
    const months = { monthly: 1, quarterly: 3, annual: 12 };
    const ms = months[plan] * 30 * 24 * 60 * 60 * 1000;
    users[idx].vipExpiry = new Date(Date.now() + ms).toISOString();
  }

  DB.set('users', users);
  addLog('purchase', currentUser.username, `VIP ${p.name} acheté — ${p.price}€ via PayPal.me`);

  const modal = document.getElementById('paypalConfirmModal');
  if (modal) modal.remove();

  toast('🎉 VIP ' + p.name + ' activé ! Merci pour ton achat !', 'success');
  navigate('dashboard');
};

function checkPayPalReturn() {
  const params = new URLSearchParams(window.location.search);
  const vipSuccess = params.get('vip_success');
  const uid = params.get('uid');

  if (vipSuccess && uid) {
    const plan = vipPlans[vipSuccess];
    if (!plan) return;

    const users = DB.get('users') || [];
    const idx = users.findIndex(u => u.id === uid);
    if (idx === -1) return;

    users[idx].vip = true;
    users[idx].vipPlan = plan.name;

    if (vipSuccess === 'lifetime') {
      users[idx].vipExpiry = null;
    } else {
      const months = { monthly: 1, quarterly: 3, annual: 12 };
      users[idx].vipExpiry = new Date(Date.now() + months[vipSuccess] * 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    DB.set('users', users);
    addLog('purchase', users[idx].username, `VIP ${plan.name} acheté (${plan.price}€)`);

    // Clean URL
    window.history.replaceState({}, '', window.location.pathname);

    toast('🎉 VIP activé ! Merci pour ton achat !', 'success');
    if (DB.get('currentUser')?.id === uid) navigate('dashboard');
  }
}

// ── PARTICLES ──
function renderParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    size: Math.random() * 2 + 0.5,
    opacity: Math.random() * 0.4 + 0.1
  }));

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 69, 0, ${p.opacity})`;
      ctx.fill();
    });

    // Draw connections
    particles.forEach((p1, i) => {
      particles.slice(i + 1).forEach(p2 => {
        const dx = p1.x - p2.x, dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(255, 69, 0, ${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
    });

    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

// ── SCROLL REVEAL ──
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ── DATE HELPERS ──
function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR');
}

function formatDateFull(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('fr-FR');
}

// ── COUNTER ANIMATION ──
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    let current = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current + (el.dataset.suffix || '');
      if (current >= target) clearInterval(timer);
    }, 30);
  });
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initDB();
  checkPayPalReturn();
  updateNavAuth();

  // Init particles on home
  renderParticles();
  initScrollReveal();
  animateCounters();

  // Close modal on overlay click
  document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'modalOverlay') closeModal();
  });

  // Enter key on forms
  document.getElementById('login-password')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleLogin();
  });
  document.getElementById('reg-confirm')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') handleRegister();
  });

  // Restore session
  const session = DB.get('currentUser');
  if (session) {
    if (session.id === 'admin') {
      isAdmin = true;
      currentUser = { username: 'DecoBikeAdmin', id: 'admin', isAdmin: true };
    } else {
      currentUser = getCurrentUser();
    }
    updateNavAuth();
  }

  // Show home by default
  showPage('home');
});
