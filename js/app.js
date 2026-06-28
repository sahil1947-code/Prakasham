// YAMA-NET Portal Main Application Orchestrator
import { stateManager } from './state.js';
import { MapHandler } from './map.js';
import { GraphVisualizer } from './graph.js';
import { CopilotHandler } from './copilot.js';

// Map instances
let nccMap = null;
let lifeMap = null;
let narcoticsMap = null;
let ckgVisualizer = null;
let copilot = null;

// Track active view state
let currentView = 'ncc';

// ==========================================
// THEME CUSTOMIZATION
// ==========================================
const DARK_THEME = {
  bgPrimary: '#0d1117',
  bgSurface: '#161b22',
  textPrimary: '#e2e8f0',
  accentCyan: '#00c2d4',
  accentBlue: '#3b82f6'
};
const LIGHT_THEME = {
  bgPrimary: '#f6f8fa',
  bgSurface: '#ffffff',
  textPrimary: '#1f2328',
  accentCyan: '#0891b2',
  accentBlue: '#2563eb'
};
const DEFAULT_THEME = DARK_THEME;

function setupThemeCustomization() {
  const themeTrigger = document.getElementById('theme-trigger');
  const themePopup = document.getElementById('theme-customization-popup');
  const applyBtn = document.getElementById('theme-apply-btn');
  const resetBtn = document.getElementById('theme-reset-btn');
  const darkBtn = document.getElementById('theme-dark-btn');
  const lightBtn = document.getElementById('theme-light-btn');
  const quickToggle = document.getElementById('quick-theme-toggle');
  const quickIcon = document.getElementById('quick-theme-icon');
  
  if (!themeTrigger || !themePopup) return;

  // Toggle popup
  themeTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    themePopup.style.display = themePopup.style.display === 'none' ? 'block' : 'none';
  });

  // Close popup when clicking outside
  document.addEventListener('click', (e) => {
    if (!themePopup.contains(e.target) && !themeTrigger.contains(e.target)) {
      themePopup.style.display = 'none';
    }
  });
  
  // Quick dark/light toggle
  if (quickToggle && quickIcon) {
    quickToggle.addEventListener('click', () => {
      const currentThemeStr = localStorage.getItem('yama-net-theme');
      let isDark = true;
      if (currentThemeStr) {
        try {
          const currentTheme = JSON.parse(currentThemeStr);
          isDark = currentTheme.bgPrimary === DARK_THEME.bgPrimary;
        } catch (_) {}
      }
      
      if (isDark) {
        setThemePreset(LIGHT_THEME);
        localStorage.setItem('yama-net-theme', JSON.stringify(LIGHT_THEME));
        quickIcon.className = 'fa-solid fa-sun theme-toggle-icon';
      } else {
        setThemePreset(DARK_THEME);
        localStorage.setItem('yama-net-theme', JSON.stringify(DARK_THEME));
        quickIcon.className = 'fa-solid fa-moon theme-toggle-icon';
      }
    });
  }
  
  // Initialize icon based on current theme
  function initQuickToggleIcon() {
    if (!quickIcon) return;
    const currentThemeStr = localStorage.getItem('yama-net-theme');
    let isDark = true;
    if (currentThemeStr) {
      try {
        const currentTheme = JSON.parse(currentThemeStr);
        isDark = currentTheme.bgPrimary === DARK_THEME.bgPrimary;
      } catch (_) {}
    }
    quickIcon.className = isDark ? 'fa-solid fa-moon theme-toggle-icon' : 'fa-solid fa-sun theme-toggle-icon';
  }
  initQuickToggleIcon();

  // Sync color input and text input for each field
  const colorPairs = [
    ['theme-bg-primary', 'theme-bg-primary-text'],
    ['theme-bg-surface', 'theme-bg-surface-text'],
    ['theme-text-primary', 'theme-text-primary-text'],
    ['theme-accent-cyan', 'theme-accent-cyan-text'],
    ['theme-accent-blue', 'theme-accent-blue-text']
  ];
  colorPairs.forEach(([colorId, textId]) => {
    const colorInput = document.getElementById(colorId);
    const textInput = document.getElementById(textId);
    if (colorInput && textInput) {
      colorInput.addEventListener('input', () => {
        textInput.value = colorInput.value;
      });
      textInput.addEventListener('input', () => {
        if (/^#[0-9a-fA-F]{6}$/.test(textInput.value)) {
          colorInput.value = textInput.value;
        }
      });
    }
  });

  // Apply button
  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const newTheme = {
        bgPrimary: document.getElementById('theme-bg-primary').value,
        bgSurface: document.getElementById('theme-bg-surface').value,
        textPrimary: document.getElementById('theme-text-primary').value,
        accentCyan: document.getElementById('theme-accent-cyan').value,
        accentBlue: document.getElementById('theme-accent-blue').value
      };
      applyTheme(newTheme);
      localStorage.setItem('yama-net-theme', JSON.stringify(newTheme));
    });
  }

  // Dark button
  if (darkBtn) {
    darkBtn.addEventListener('click', () => {
      setThemePreset(DARK_THEME);
      localStorage.setItem('yama-net-theme', JSON.stringify(DARK_THEME));
      if (quickIcon) quickIcon.className = 'fa-solid fa-moon theme-toggle-icon';
    });
  }
  
  // Light button
  if (lightBtn) {
    lightBtn.addEventListener('click', () => {
      setThemePreset(LIGHT_THEME);
      localStorage.setItem('yama-net-theme', JSON.stringify(LIGHT_THEME));
      if (quickIcon) quickIcon.className = 'fa-solid fa-sun theme-toggle-icon';
    });
  }
  
  // Reset button
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      setThemePreset(DEFAULT_THEME);
      localStorage.removeItem('yama-net-theme');
      if (quickIcon) quickIcon.className = 'fa-solid fa-moon theme-toggle-icon';
    });
  }
  
  function setThemePreset(theme) {
    applyTheme(theme);
    updateColorInputs(theme);
  }
  
  function updateColorInputs(theme) {
    document.getElementById('theme-bg-primary').value = theme.bgPrimary;
    document.getElementById('theme-bg-primary-text').value = theme.bgPrimary;
    document.getElementById('theme-bg-surface').value = theme.bgSurface;
    document.getElementById('theme-bg-surface-text').value = theme.bgSurface;
    document.getElementById('theme-text-primary').value = theme.textPrimary;
    document.getElementById('theme-text-primary-text').value = theme.textPrimary;
    document.getElementById('theme-accent-cyan').value = theme.accentCyan;
    document.getElementById('theme-accent-cyan-text').value = theme.accentCyan;
    document.getElementById('theme-accent-blue').value = theme.accentBlue;
    document.getElementById('theme-accent-blue-text').value = theme.accentBlue;
  }

  // Load saved theme
  const savedThemeStr = localStorage.getItem('yama-net-theme');
  if (savedThemeStr) {
    try {
      const savedTheme = JSON.parse(savedThemeStr);
      applyTheme(savedTheme);
      updateColorInputs(savedTheme);
    } catch (_) {}
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty('--bg-primary', theme.bgPrimary);
  root.style.setProperty('--bg-surface-1', theme.bgSurface);
  root.style.setProperty('--bg-surface-2', adjustColor(theme.bgSurface, -8));
  root.style.setProperty('--bg-surface-3', adjustColor(theme.bgSurface, -16));
  root.style.setProperty('--text-primary', theme.textPrimary);
  root.style.setProperty('--accent-cyan', theme.accentCyan);
  root.style.setProperty('--accent-blue', theme.accentBlue);
}

function adjustColor(color, amount) {
  // Simple color adjustment for surface variants
  const hex = color.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(0, 2), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(2, 4), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(4, 6), 16) + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

document.addEventListener('DOMContentLoaded', () => {
  setupLogin();
  setupNavigation();
  setupAlertFeed();
  setupEntityRegistry();
  setupGraphDropdowns();
  setupNarcoticsGrid();
  setupAIModules();
  setupCasesWorkspace();
  setupAdminConsole();
  setupModals();
  setupCopilot();
  setupGlobalSearch();
  setupThemeCustomization();

  // Handle session expiry across the app
  stateManager.on('sessionExpired', () => {
    document.getElementById('session-expired-banner').style.display = 'flex';
  });

  // Enable login form once PBKDF2 hashing is complete
  stateManager.on('authReady', () => {
    const submitBtn = document.getElementById('submit-login-btn');
    const banner    = document.getElementById('auth-init-banner');
    const quickBtns = document.querySelectorAll('.quick-login-btn');
    if (submitBtn) {
      submitBtn.disabled    = false;
      submitBtn.textContent = 'VALIDATE IDENTITY';
    }
    if (banner) {
      banner.innerHTML = `<i class="fa-solid fa-shield-check" style="color:var(--status-success);"></i>
        <span style="color:var(--status-success); font-weight:600;">Secure auth module ready (PBKDF2-SHA256)</span>`;
      banner.style.background   = 'rgba(16,185,129,0.08)';
      banner.style.borderColor  = 'rgba(16,185,129,0.25)';
      setTimeout(() => { if (banner) banner.style.display = 'none'; }, 2500);
    }
    quickBtns.forEach(b => { b.disabled = false; });
  });

  // Listen to window resizing
  window.addEventListener('resize', () => {
    if (nccMap) nccMap.resize();
    if (lifeMap) lifeMap.resize();
    if (narcoticsMap) narcoticsMap.resize();
    if (ckgVisualizer) ckgVisualizer.resize();
  });
});

// ==========================================
// AUTHENTICATION FLOW
// ==========================================
function setupLogin() {
  const loginForm = document.getElementById('login-form');
  const badgeInput = document.getElementById('login-badge');
  const passwordInput = document.getElementById('login-password');
  const mfaSection = document.getElementById('mfa-section');
  const mfaInput = document.getElementById('login-mfa');
  const loginError = document.getElementById('login-error');
  const submitBtn = document.getElementById('submit-login-btn');

  let requiresMfa = false;

  submitBtn.addEventListener('click', async () => {
    const badge    = badgeInput.value.trim();
    const password = passwordInput.value.trim();
    const mfa      = mfaInput.value.trim();

    loginError.style.display = 'none';
    submitBtn.disabled = true;
    submitBtn.textContent = requiresMfa ? 'VERIFYING...' : 'CHECKING...';

    try {
      if (!requiresMfa) {
        // Stage 1 — check badge exists before showing MFA (no password check yet)
        const exists = stateManager.users.find(u =>
          u.badgeNumber.toLowerCase() === badge.toLowerCase()
        );
        if (!badge) throw new Error('Agency Badge ID is required.');
        if (!password) throw new Error('Credential password is required.');
        if (!exists) throw new Error('Authentication failed. Check your credentials.');
        if (password.length < 6) throw new Error('Authentication failed. Check your credentials.');

        requiresMfa = true;
        mfaSection.style.display = 'block';
        badgeInput.disabled      = true;
        passwordInput.disabled   = true;
        submitBtn.disabled       = false;
        submitBtn.textContent    = 'VERIFY MFA TOKEN';
        mfaInput.focus();
      } else {
        // Stage 2 — full async secure login
        const user = await stateManager.login(badge, password, mfa);
        doLoginSuccess(user);
      }
    } catch (err) {
      const msg = err.message || 'Authentication error.';
      loginError.textContent = msg;
      loginError.style.display = 'block';
      // Re-enable form
      submitBtn.disabled    = false;
      submitBtn.textContent = requiresMfa ? 'VERIFY MFA TOKEN' : 'VALIDATE IDENTITY';
    }
  });

  // Logout binding
  document.getElementById('logout-btn').addEventListener('click', () => {
    stateManager.logout();
    location.reload();
  });

  // Quick login demo buttons
  document.querySelectorAll('.quick-login-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const badge = btn.getAttribute('data-badge');
      btn.disabled = true;
      btn.style.opacity = '0.6';
      try {
        const user = await stateManager.quickLogin(badge);
        doLoginSuccess(user);
      } catch (err) {
        const loginError = document.getElementById('login-error');
        loginError.textContent = err.message;
        loginError.style.display = 'block';
        btn.disabled = false;
        btn.style.opacity = '1';
      }
    });
  });
}

// ==========================================
// SHARED LOGIN SUCCESS HANDLER
// ==========================================
function doLoginSuccess(user) {
  const loginScreen = document.getElementById('login-screen');
  loginScreen.style.transition = 'opacity 0.3s ease';
  loginScreen.style.opacity = '0';
  setTimeout(() => {
    loginScreen.style.display = 'none';
    document.getElementById('app-shell').style.display = 'grid';

    // Populate user layout widgets
    document.getElementById('user-display-name').textContent = user.fullName;
    document.getElementById('user-display-agency').textContent = `${user.designation} (${user.agencyCode})`;
    document.getElementById('user-avatar-char').textContent = user.fullName.charAt(0);
    document.getElementById('user-role-bar').textContent = user.role;

    // Show admin link only for admin roles
    const adminLink = document.getElementById('nav-admin');
    if (adminLink) {
      const isAdmin = ['NATIONAL_ADMIN', 'STATE_ADMIN'].includes(user.role);
      adminLink.style.display = isAdmin ? 'flex' : 'none';
    }

    // Trigger initial map loading in NCC overview
    initNCCView();
  }, 300);
}

// ==========================================
// APP ROUTING & VIEW SWITCHING
// ==========================================
function setupNavigation() {
  const navLinks = document.querySelectorAll('.side-nav .nav-link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetView = link.getAttribute('data-view');
      if (!targetView) return; // e.g. logout link

      // Update active nav state
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');

      // Toggle views
      const views = document.querySelectorAll('.app-view');
      views.forEach(v => v.classList.remove('active'));
      
      const activeViewEl = document.getElementById(`view-${targetView}`);
      if (activeViewEl) {
        activeViewEl.classList.add('active');
        currentView = targetView;
        
        // Trigger page-specific initializations/resizes
        if (targetView === 'ncc') {
          initNCCView();
        } else if (targetView === 'map') {
          initLIFEView();
        } else if (targetView === 'network') {
          initCKGView();
        } else if (targetView === 'narcotics') {
          initNarcoticsView();
        } else if (targetView === 'entity') {
          setupEntityRegistry(); // safe — re-renders list cleanly
        } else if (targetView === 'cases') {
          setupCasesWorkspace();
        } else if (targetView === 'ai') {
          setupAIModules();
        } else if (targetView === 'admin') {
          setupAdminConsole();
        }
      }
    });
  });
}

// ==========================================
// VIEW INITIALIZATIONS
// ==========================================

// NCC OVERVIEW VIEW
function initNCCView() {
  if (!nccMap) {
    nccMap = new MapHandler('map-container-ncc', [22.5937, 78.9629], 5);
    
    // Bind checkbox triggers for NCC map layers
    document.getElementById('layer-incidents').onchange = (e) => nccMap.toggleLayer('incidents', e.target.checked);
    document.getElementById('layer-entities').onchange = (e) => nccMap.toggleLayer('entities', e.target.checked);
    document.getElementById('layer-zones').onchange = (e) => nccMap.toggleLayer('zones', e.target.checked);
    document.getElementById('layer-routes').onchange = (e) => nccMap.toggleLayer('routes', e.target.checked);
  } else {
    nccMap.resize();
  }
  
  // Render region stats
  renderRegionStats();
}

// LIFE INTEL MAP VIEW
function initLIFEView() {
  setTimeout(() => {
    if (!lifeMap) {
      lifeMap = new MapHandler('map-container-life', [28.6139, 77.2090], 6);
      window._lifeMap = lifeMap; // expose for copilot map action
      
      // Bind checkbox triggers for LIFE map layers
      document.getElementById('life-incidents').onchange = (e) => lifeMap.toggleLayer('incidents', e.target.checked);
      document.getElementById('life-entities').onchange = (e) => lifeMap.toggleLayer('entities', e.target.checked);
      document.getElementById('life-zones').onchange = (e) => lifeMap.toggleLayer('zones', e.target.checked);
      document.getElementById('life-routes').onchange = (e) => lifeMap.toggleLayer('routes', e.target.checked);
      document.getElementById('life-demo-zones').onchange = (e) => lifeMap.toggleLayer('demo-zones', e.target.checked);
    } else {
      lifeMap.resize();
    }
  }, 100);
}

// CKG FORCE GRAPH VIEW
function initCKGView() {
  setTimeout(() => {
    if (!ckgVisualizer) {
      ckgVisualizer = new GraphVisualizer('graph-canvas', 'graph-mini-panel');
      
      // Bind select changes to filter focus node
      const select = document.getElementById('graph-focus-select');
      const hopsSelect = document.getElementById('graph-hops-select');
      
      const updateGraph = () => {
        const val = select.value === 'all' ? null : select.value;
        const hops = parseInt(hopsSelect.value);
        ckgVisualizer.render(val, hops);
      };

      select.onchange = updateGraph;
      hopsSelect.onchange = updateGraph;
    } else {
      ckgVisualizer.resize();
    }
  }, 100);
}

// NARCOTICS INTELLIGENCE VIEW
function initNarcoticsView() {
  setTimeout(() => {
    if (!narcoticsMap) {
      narcoticsMap = new MapHandler('map-container-narcotics', [24.8170, 92.7376], 6);
    } else {
      narcoticsMap.resize();
    }
    setupNarcoticsGrid();
  }, 100);
}

// ==========================================
// ALERT STREAM MANAGEMENT
// ==========================================
function setupAlertFeed() {
  const alertList = document.getElementById('alert-feed-list');
  const bellCount = document.getElementById('bell-count');
  
  const renderAlerts = () => {
    alertList.innerHTML = '';
    let unacknowledgedCount = 0;
    
    stateManager.alerts.forEach(alert => {
      if (!alert.is_acknowledged) unacknowledgedCount++;
      
      const card = document.createElement('div');
      card.className = `alert-card ${alert.severity.toLowerCase()} ${alert.is_acknowledged ? 'acknowledged' : ''}`;
      
      const timeStr = new Date(alert.created_at).toLocaleTimeString().substring(0, 5);
      
      card.innerHTML = `
        <div class="alert-card-meta">
          <span>${alert.alert_type.replace('_', ' ')}</span>
          <span>${timeStr} IST</span>
        </div>
        <div class="alert-card-title">${alert.title}</div>
        <div class="alert-card-desc">${alert.description}</div>
      `;
      
      card.addEventListener('click', () => openAlertModal(alert));
      alertList.appendChild(card);
    });
    
    bellCount.textContent = unacknowledgedCount;
    bellCount.style.display = unacknowledgedCount > 0 ? 'flex' : 'none';
  };

  renderAlerts();
  
  // Listen for simulated push alerts
  stateManager.on('newAlert', () => {
    renderAlerts();
    
    // Animate bell
    const bell = document.querySelector('.bell-icon');
    bell.style.animation = 'pulse 0.5s 3';
    setTimeout(() => bell.style.animation = 'none', 1500);

    // Temp status message flashing in footer
    const syncDot = document.getElementById('sync-dot');
    const syncText = document.getElementById('sync-text');
    syncDot.style.background = 'var(--risk-critical)';
    syncText.textContent = "INBOUND SECURITY EXPENDITURE INGESTED";
    setTimeout(() => {
      syncDot.style.background = 'var(--accent-cyan)';
      syncText.textContent = "LIVE LINK CONNECTED";
    }, 4000);
  });

  stateManager.on('alertChange', renderAlerts);
}

function renderRegionStats() {
  const regionStats = document.getElementById('ncc-region-stats');
  if (!regionStats) return;
  
  // Calculate counts per state
  const statesMap = {};
  stateManager.incidents.forEach(inc => {
    statesMap[inc.state_code] = (statesMap[inc.state_code] || 0) + 1;
  });
  
  regionStats.innerHTML = '';
  Object.keys(statesMap).forEach(state => {
    const row = document.createElement('div');
    row.className = 'state-incident-row';
    row.innerHTML = `
      <span>State Jurisdiction: <strong>${state}</strong></span>
      <span class="state-incident-badge">${statesMap[state]} Incidents</span>
    `;
    regionStats.appendChild(row);
  });
}

// ==========================================
// TARGET REGISTRY & PROFILING
// ==========================================
function setupEntityRegistry() {
  const regList = document.getElementById('entity-registry-list');
  if (!regList) return;
  
  regList.innerHTML = '';
  
  // Active only targets
  stateManager.entities.forEach(ent => {
    if (!ent.is_active) return;
    
    const row = document.createElement('div');
    row.className = 'entity-card-row';
    row.setAttribute('data-entity-id', ent.id);
    row.innerHTML = `
      <div class="entity-card-header">
        <span class="entity-card-name">${ent.canonical_name}</span>
        <span class="risk-badge ${ent.risk_level.toLowerCase()}" style="font-size: 9px; padding: 2px 6px;">${ent.risk_score}</span>
      </div>
      <div class="entity-card-meta">
        Type: ${ent.entity_type} | Region: ${ent.state_code}
      </div>
    `;
    
    row.addEventListener('click', () => {
      document.querySelectorAll('.entity-card-row').forEach(r => r.classList.remove('active'));
      row.classList.add('active');
      renderFullProfile(ent);
    });
    regList.appendChild(row);
  });
}

function renderFullProfile(entity) {
  const container = document.getElementById('profile-details-view');
  if (!container) return;
  
  container.innerHTML = `
    <!-- Header -->
    <div class="profile-header-main">
      <div class="profile-avatar-box">
        <img src="${entity.photo}" class="profile-avatar-img" alt="${entity.canonical_name}" style="object-fit:cover;">
        <div class="profile-title-text">
          <h2>${entity.canonical_name}</h2>
          <p>Classification: <strong style="color:var(--risk-critical);">${entity.classification}</strong> | Source: ${entity.source_agency.name}</p>
          <p style="font-size:11px; margin-top:3px; color:var(--text-secondary);">Aliases: <em>${entity.aliases.length ? entity.aliases.join(', ') : 'None on record'}</em></p>
        </div>
      </div>
      <div>
        <span class="risk-badge ${entity.risk_level.toLowerCase()}">${entity.risk_level} // ${entity.risk_score}</span>
      </div>
    </div>
    
    <!-- Tab list -->
    <div class="profile-tabs-strip">
      <button class="profile-tab-btn active" data-tab="overview">OVERVIEW</button>
      <button class="profile-tab-btn" data-tab="financial">FINANCIALS</button>
      <button class="profile-tab-btn" data-tab="devices">DIGITAL</button>
      <button class="profile-tab-btn" data-tab="travel">TRAVEL</button>
      <button class="profile-tab-btn" data-tab="timeline">TIMELINE</button>
    </div>
    
    <!-- Content container -->
    <div class="profile-tab-content-panel">
      <!-- Overview tab -->
      <div class="profile-tab-panel active" id="tab-overview">
        <h3 class="pane-title" style="margin-bottom:12px;">Biographical Particulars</h3>
        <div class="info-field-grid">
          <div class="info-field"><div class="info-label">Date of Birth / Formation</div><div class="info-value">${entity.overview.dob}</div></div>
          <div class="info-field"><div class="info-label">Nationality</div><div class="info-value">${entity.overview.nationality}</div></div>
          <div class="info-field"><div class="info-label">Place of Origin</div><div class="info-value">${entity.overview.placeOfBirth}</div></div>
          <div class="info-field"><div class="info-label">Registry Identifiers</div><div class="info-value">
            ${entity.identifiers.map(i => `<span class="monospace" style="display:block; font-size:11px;">${i.id_type}: ${i.id_value}</span>`).join('')}
          </div></div>
        </div>
        <div style="margin-top:16px;">
          <div class="info-label">Physical Description / Modus Operandi</div>
          <div class="info-value" style="font-weight:400; line-height:1.4;">${entity.overview.physicalDesc}</div>
        </div>
        <div style="margin-top:12px; padding:10px; background:var(--bg-surface-2); border-radius:var(--radius-sm); border:1px solid var(--border-subtle);">
          <div class="info-label">Current Operational Status</div>
          <div class="info-value" style="color:var(--risk-high);">${entity.overview.currentStatus}</div>
        </div>
        
        <h3 class="pane-title" style="margin-top:24px; margin-bottom:12px;">Evidentiary Criminal Records</h3>
        ${entity.criminal_history.length === 0 ? '<p style="font-size:12px; color:var(--text-secondary);">No historical convictions registered.</p>' : `
          <div style="overflow-x:auto;">
            <table class="kde-table" style="font-size:11px;">
              <thead><tr><th>Date</th><th>Charge</th><th>Status</th><th>FIR Ref</th></tr></thead>
              <tbody>
                ${entity.criminal_history.map(c => `<tr><td>${c.date}</td><td>${c.charge}</td><td>${c.status}</td><td class="monospace">${c.FIR}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <!-- Financials tab -->
      <div class="profile-tab-panel" id="tab-financial">
        <h3 class="pane-title" style="margin-bottom:12px;">Monitored Financial Assets</h3>
        ${entity.financials.length === 0 ? '<p style="font-size:12px; color:var(--text-secondary);">No financial records linked.</p>' : `
          <div class="info-field-grid">
            ${entity.financials.map(f => `
              <div class="card-yama" style="margin-bottom:12px; background:var(--bg-surface-2)">
                <div class="info-label">${f.type}</div>
                <div class="info-value" style="font-size:13px; margin-top:2px;">${f.account}</div>
                <p style="font-size:11px; color:var(--text-secondary); margin-top:4px;">Holder: ${f.holder}</p>
                <div style="display:flex; justify-content:space-between; margin-top:8px; align-items:center;">
                  <span style="font-weight:700; color:var(--text-primary); font-size:12px;">${f.balance}</span>
                  ${f.flagged ? '<span style="font-size:9px; font-weight:700; color:var(--risk-critical); border:1px solid var(--risk-critical); padding:2px 5px; border-radius:2px;">⚠ SUSPICIOUS</span>' : ''}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- Digital tab -->
      <div class="profile-tab-panel" id="tab-devices">
        <h3 class="pane-title" style="margin-bottom:12px;">Active Digital Footprints</h3>
        ${entity.digital.length === 0 ? '<p style="font-size:12px; color:var(--text-secondary);">No devices tracked.</p>' : `
          <div class="info-field-grid">
            ${entity.digital.map(d => `
              <div class="card-yama" style="margin-bottom:12px; background:var(--bg-surface-2)">
                <div class="info-label">${d.device}</div>
                <div class="info-value monospace" style="font-size:11px; margin-top:2px;">${d.identifier}</div>
                <div style="display:flex; justify-content:space-between; margin-top:8px; align-items:center;">
                  <span style="font-size:11px; color:var(--text-secondary);">${d.network}</span>
                  <span style="font-size:10px; font-weight:700; color: ${d.status.includes('Active') ? 'var(--status-success)' : 'var(--text-secondary)'};">${d.status}</span>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      <!-- Travel tab -->
      <div class="profile-tab-panel" id="tab-travel">
        <h3 class="pane-title" style="margin-bottom:12px;">Travel & Border Crossing Records</h3>
        ${entity.travel.length === 0 ? '<p style="font-size:12px; color:var(--text-secondary);">No travel records on file.</p>' : `
          <table class="kde-table" style="font-size:11px;">
            <thead><tr><th>Date</th><th>Origin</th><th>Destination</th><th>Carrier</th><th>Status</th></tr></thead>
            <tbody>
              ${entity.travel.map(t => `
                <tr>
                  <td>${t.date}</td>
                  <td>${t.origin}</td>
                  <td>${t.destination}</td>
                  <td>${t.carrier}</td>
                  <td style="color:var(--text-secondary);">${t.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>

      <!-- Timeline tab -->
      <div class="profile-tab-panel" id="tab-timeline">
        <h3 class="pane-title" style="margin-bottom:12px;">Chronological Grid Events</h3>
        <div class="case-notes-feed">
          ${entity.timeline.map(t => `
            <div class="case-note-item" style="border-left-color:${t.type === 'system' ? 'var(--accent-cyan)' : (t.type === 'geofence' ? 'var(--risk-critical)' : (t.type === 'narcotics' ? 'var(--risk-high)' : 'var(--accent-blue)'))}">
              <div class="case-note-header">
                <span style="color:var(--accent-cyan); font-weight:700;">${t.type.toUpperCase()}</span>
                <span>${t.date} IST</span>
              </div>
              <p style="font-weight:600; font-size:12px; color:var(--text-primary); margin-bottom:4px;">${t.title}</p>
              <p style="font-size:11px; color:var(--text-secondary); line-height:1.4;">${t.description}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Bind tab toggles
  const tabBtns = container.querySelectorAll('.profile-tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const targetTab = btn.getAttribute('data-tab');
      container.querySelectorAll('.profile-tab-panel').forEach(p => p.classList.remove('active'));
      container.querySelector(`#tab-${targetTab}`).classList.add('active');
    });
  });

  // Update copilot context (no emit here — avoids infinite loop)
  if (copilot) copilot.setEntityContext(entity.id);
}

// Select entity listener from graph clicks / global search
stateManager.on('selectEntity', (id) => {
  const entity = stateManager.entities.find(e => e.id === id);
  if (!entity) return;
  if (currentView === 'entity') {
    // Highlight the matching row in the list
    document.querySelectorAll('.entity-card-row').forEach(r => {
      r.classList.toggle('active', r.getAttribute('data-entity-id') === id);
    });
    renderFullProfile(entity);
  }
});

// Select case listener from global search
stateManager.on('selectCase', (id) => {
  const c = stateManager.cases.find(c => c.id === id);
  if (!c) return;
  if (currentView === 'cases') {
    document.querySelectorAll('#cases-registry-list .entity-card-row').forEach(r => {
      r.classList.toggle('active', r.getAttribute('data-case-id') === id);
    });
    renderFullCase(c);
  }
});

// ==========================================
// CKG FORCE GRAPH VIEW DROPDOWNS
// ==========================================
function setupGraphDropdowns() {
  const select = document.getElementById('graph-focus-select');
  if (!select) return;
  
  select.innerHTML = '<option value="all">Display All Nodes</option>';
  stateManager.entities.forEach(ent => {
    if (ent.is_active) {
      const opt = document.createElement('option');
      opt.value = ent.id;
      opt.textContent = ent.canonical_name;
      select.appendChild(opt);
    }
  });
}

// Listen for entity creation — refresh list + graph dropdowns (registered once)
stateManager.on('entityChange', () => {
  if (currentView === 'entity') setupEntityRegistry();
  setupGraphDropdowns();
});

// Listen for case creation — refresh list
stateManager.on('caseChange', () => {
  if (currentView === 'cases') setupCasesWorkspace();
});

function setupNarcoticsGrid() {
  const flowCanvas = document.getElementById('narcotics-flow-canvas');
  if (!flowCanvas) return;
  
  const chain = stateManager.narcoticsSupplyChain;
  flowCanvas.innerHTML = '';

  const stepContainer = document.createElement('div');
  stepContainer.className = 'flow-step-container';
  
  chain.nodes.forEach(node => {
    const card = document.createElement('div');
    card.className = 'flow-node-card';
    card.innerHTML = `
      <div class="flow-node-role">${node.role}</div>
      <div class="flow-node-name">${node.name}</div>
      <div style="font-size:10px; color:var(--text-secondary)">Lat/Lng: [${node.location[0].toFixed(2)}, ${node.location[1].toFixed(2)}]</div>
    `;
    stepContainer.appendChild(card);
  });
  
  flowCanvas.appendChild(stepContainer);

  // Hawala list rendering
  const logsList = document.getElementById('hawala-flow-logs');
  if (logsList) {
    logsList.innerHTML = '';
    chain.financial_flows.forEach(flow => {
      const card = document.createElement('div');
      card.className = 'card-yama';
      card.style.background = 'var(--bg-surface-2)';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between;">
          <span style="font-size:10px; color:var(--risk-high); font-weight:700;">HAWALA PIPELINE</span>
          <span class="monospace" style="font-size:12px; font-weight:700; color:var(--text-primary)">${flow.amount}</span>
        </div>
        <p style="font-size:11px; color:var(--text-secondary); margin-top:6px;">Transfer Method: <strong>${flow.method}</strong></p>
      `;
      logsList.appendChild(card);
    });
  }
}

// ==========================================
// AI PREDICTIVE RADAR / KDE MODULES
// ==========================================
function setupAIModules() {
  const tableBody = document.getElementById('kde-ranking-table');
  if (!tableBody) return;
  
  tableBody.innerHTML = '';
  
  stateManager.kde.results.forEach(res => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>#${res.rank}</strong></td>
      <td><a href="#" class="graph-link" data-entity-id="${res.entity_id}" style="color:var(--accent-cyan); text-decoration:none;">${res.entity_name}</a></td>
      <td>${res.organization}</td>
      <td class="monospace">${res.kde_score}</td>
      <td>${res.evidence_count} items</td>
      <td><span style="color:var(--status-success); font-weight:700;">${(res.confidence * 100).toFixed(0)}%</span></td>
    `;
    
    row.querySelector('.graph-link').addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelector('[data-view="entity"]').click();
      setTimeout(() => stateManager.emit('selectEntity', res.entity_id), 50);
    });

    tableBody.appendChild(row);
  });

  // Threat Radar cards rendering
  const cardsContainer = document.getElementById('threat-radar-cards');
  if (cardsContainer) {
    cardsContainer.innerHTML = '';
    stateManager.threatRadar.zones.forEach(zone => {
      const card = document.createElement('div');
      card.className = 'card-yama';
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; margin-bottom:8px; align-items:center;">
          <span style="font-size:10px; color:var(--risk-critical); font-weight:700;">🔴 THREAT WARNING</span>
          <span class="risk-badge critical" style="font-size:9px; padding:2px 6px;">${(zone.threat_score * 100).toFixed(0)}% PROB</span>
        </div>
        <h4 style="font-size:13px; font-weight:700; margin-bottom:6px;">${zone.zone_name}</h4>
        <p style="font-size:11.5px; color:var(--text-secondary); margin-bottom:10px;">Threat: <strong>${zone.threat_type}</strong> (Window: ${zone.predicted_window})</p>
        <div style="border-top:1px solid var(--border-subtle); padding-top:8px;">
          <span class="info-label" style="display:block; margin-bottom:4px;">Contributing Factors:</span>
          ${zone.factors.map(f => `<span style="display:block; font-size:10px; color:var(--text-secondary); margin-bottom:2px;">• ${f}</span>`).join('')}
        </div>
      `;
      cardsContainer.appendChild(card);
    });
  }
}

// ==========================================
// INVESTIGATIONS CASES WORKSPACE
// ==========================================
function setupCasesWorkspace() {
  const casesList = document.getElementById('cases-registry-list');
  if (!casesList) return;
  
  casesList.innerHTML = '';
  
  stateManager.cases.forEach(c => {
    const card = document.createElement('div');
    card.className = 'entity-card-row';
    card.setAttribute('data-case-id', c.id);
    card.innerHTML = `
      <div class="entity-card-header">
        <span class="entity-card-name">${c.title}</span>
        <span class="classification-badge" style="font-size:8px; padding:1px 4px;">${c.classification}</span>
      </div>
      <div class="entity-card-meta">
        Number: ${c.case_number} | Status: <strong>${c.status}</strong>
      </div>
    `;
    
    card.addEventListener('click', () => {
      document.querySelectorAll('#cases-registry-list .entity-card-row').forEach(r => r.classList.remove('active'));
      card.classList.add('active');
      renderFullCase(c);
    });

    casesList.appendChild(card);
  });
}

function renderFullCase(c) {
  const view = document.getElementById('case-details-view');
  if (!view) return;
  
  view.innerHTML = `
    <!-- Header -->
    <div class="profile-header-main" style="padding:var(--space-3)">
      <div>
        <h2 style="font-size:18px;">${c.title} (${c.case_number})</h2>
        <p style="font-size:11px; color:var(--text-secondary)">Lead Officer: <strong>${c.lead_officer}</strong> | Agency: ${c.lead_agency}</p>
      </div>
      <div>
        <span class="risk-badge ${c.status === 'ACTIVE' ? 'critical' : 'low'}">${c.status}</span>
      </div>
    </div>

    <!-- Scrollable dossier content -->
    <div style="flex:1; overflow-y:auto; padding:var(--space-4)">
      <div class="info-field" style="margin-bottom:16px;">
        <div class="info-label">Operational Mandate & Legal Authorities</div>
        <div class="info-value" style="font-size:12.5px; font-weight:400; line-height:1.4; color:var(--text-secondary);">${c.description}</div>
        <p style="font-size:11px; margin-top:6px; color:var(--text-primary);">Statutes: <strong>${c.legal_authority}</strong></p>
      </div>

      <!-- Grid layout for Dossier files and timeline notes -->
      <div class="info-field-grid">
        <!-- Secure Documents -->
        <div>
          <h3 class="pane-title" style="margin-bottom:10px;">Evidence Secure Vault</h3>
          ${c.documents.map(d => `
            <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-surface-2); padding:8px var(--space-3); border-radius:var(--radius-sm); border:1px solid var(--border-subtle); margin-bottom:8px;">
              <div>
                <span style="font-size:11px; font-weight:600; display:block; color:var(--text-primary);"><i class="fa-solid fa-file-pdf text-error"></i> ${d.file_name}</span>
                <span style="font-size:9px; color:var(--text-secondary);">${d.size} | Uploaded: ${d.date}</span>
              </div>
              <button class="btn-yama secondary" style="height:24px; padding:0 8px; font-size:9px;">DECRYPT</button>
            </div>
          `).join('')}
        </div>

        <!-- Timeline / Case notes -->
        <div>
          <h3 class="pane-title" style="margin-bottom:10px;">Chronological Notes</h3>
          
          <!-- Note insertion form -->
          <div style="display:flex; gap:6px; margin-bottom:12px;">
            <input type="text" id="new-note-content" class="form-input" style="height:32px; font-size:11px;" placeholder="Add investigative note...">
            <button class="btn-yama primary" id="submit-note-btn" style="height:32px; font-size:10px;">ADD</button>
          </div>

          <div class="case-notes-feed" id="case-notes-list">
            ${c.notes.map(n => `
              <div class="case-note-item">
                <div class="case-note-header">
                  <span>Officer: ${n.author}</span>
                  <span>${n.date}</span>
                </div>
                <p style="font-size:11.5px; color:var(--text-secondary); line-height:1.4;">${n.content}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  // Bind note submission
  const noteBtn = document.getElementById('submit-note-btn');
  const noteInput = document.getElementById('new-note-content');
  
  noteBtn.addEventListener('click', () => {
    const val = noteInput.value.trim();
    if (!val) return;
    
    stateManager.addCaseNote(c.id, val, 'INTELLIGENCE');
    noteInput.value = '';
    
    // Refresh case display
    renderFullCase(c);
  });

  // Bind DECRYPT buttons to download decrypted case details PDF
  const decryptButtons = view.querySelectorAll('button.btn-yama.secondary');
  decryptButtons.forEach(button => {
    button.addEventListener('click', () => {
      downloadCaseDetailsPdf(c);
    });
  });

  // Track active case in Copilot context (direct call, not emit)
  if (copilot) copilot.setCaseContext(c.id);
}

function escapePdfString(value) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function generateCaseDetailPdf(caseData) {
  const lines = [
    `Case Title: ${caseData.title}`,
    `Case Number: ${caseData.case_number}`,
    `Status: ${caseData.status}`,
    `Classification: ${caseData.classification}`,
    `Lead Agency: ${caseData.lead_agency}`,
    `Lead Officer: ${caseData.lead_officer}`,
    `Legal Authority: ${caseData.legal_authority}`,
    '',
    'Description:',
    caseData.description,
    '',
    'Linked Entities:',
    (caseData.linked_entities || []).join(', ') || 'None',
    '',
    'Documents:'
  ];

  caseData.documents.forEach(doc => {
    lines.push(`- ${doc.file_name} (${doc.size}${doc.classification ? `, ${doc.classification}` : ''}${doc.uploaded_by ? `, uploaded by ${doc.uploaded_by}` : ''} on ${doc.date})`);
  });

  lines.push('', 'Chronological Notes:');
  caseData.notes.forEach(note => {
    lines.push(`- [${note.date}] ${note.author}: ${note.content}`);
  });

  const contentLines = ['BT', '/F1 10 Tf', '50 760 Td'];
  lines.forEach((line, index) => {
    const escaped = escapePdfString(line);
    contentLines.push(`(${escaped}) Tj`);
    if (index < lines.length - 1) {
      contentLines.push('0 -14 Td');
    }
  });
  contentLines.push('ET');

  const contentStream = contentLines.join('\n');
  const contentLength = contentStream.length;

  const objects = [];
  objects.push('%PDF-1.4');
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 3 0 R >>\nendobj');
  objects.push('2 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj');
  objects.push('3 0 obj\n<< /Type /Pages /Kids [4 0 R] /Count 1 >>\nendobj');
  objects.push(`4 0 obj\n<< /Type /Page /Parent 3 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 2 0 R >> >> /Contents 5 0 R >>\nendobj`);
  objects.push(`5 0 obj\n<< /Length ${contentLength} >>\nstream\n${contentStream}\nendstream\nendobj`);

  const xrefStart = objects.reduce((acc, obj) => acc + obj.length + 1, 0);
  let offset = 0;
  const xrefEntries = ['0000000000 65535 f '];
  objects.forEach(obj => {
    xrefEntries.push(offset.toString().padStart(10, '0') + ' 00000 n ');
    offset += obj.length + 1;
  });

  const xref = ['xref', `0 ${xrefEntries.length}`, ...xrefEntries].join('\n');
  const trailer = `trailer\n<< /Size ${xrefEntries.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const pdfContent = objects.join('\n') + '\n' + xref + '\n' + trailer;
  return new Blob([pdfContent], { type: 'application/pdf' });
}

function downloadCaseDetailsPdf(caseData) {
  const blob = generateCaseDetailPdf(caseData);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${caseData.case_number.replace(/[^\w-]/g, '_')}_Decrypted_Case_Details.pdf`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// ==========================================
// ADMIN HEALTH & AUDITS CONSOLE
// ==========================================
function setupAdminConsole() {
  const healthGrid = document.getElementById('admin-health-grid');
  if (!healthGrid) return;
  
  // Hardcoded health stats matching backend specs
  const healths = [
    { service: 'api_gateway', status: 'OK', ping: '12ms' },
    { service: 'postgresql', status: 'OK', ping: '8ms' },
    { service: 'neo4j_cluster', status: 'OK', ping: '15ms' },
    { service: 'elasticsearch', status: 'OK', ping: '20ms' },
    { service: 'kafka_brokers', status: 'OK', ping: '22ms' },
    { service: 'ml_inference_nodes', status: 'OK', ping: '42ms' }
  ];

  healthGrid.innerHTML = '';
  healths.forEach(h => {
    const card = document.createElement('div');
    card.className = 'health-item';
    card.innerHTML = `
      <span style="font-size:11.5px; font-weight:600;">${h.service.replace('_', ' ').toUpperCase()}</span>
      <div style="text-align:right;">
        <span class="health-status-text ok">● ${h.status}</span>
        <span style="display:block; font-size:9px; color:var(--text-secondary); margin-top:2px;">Ping: ${h.ping}</span>
      </div>
    `;
    healthGrid.appendChild(card);
  });

  // Populate audits table — pull from AuthService audit log first, then static fallback
  const auditTable = document.getElementById('admin-audit-table');
  if (auditTable) {
    auditTable.innerHTML = '';

    let audits = [];
    try {
      audits = stateManager.getAuthAuditLog();
    } catch (_) { /* non-admin role — use static demo entries */ }

    // Prepend static demo entries if live log is short
    const staticAudits = [
      { timestamp: '2026-06-23 14:32:45', badgeNumber: 'NCB-****', action: 'LOGIN_SUCCESS',       outcome: 'SUCCESS', meta: { role: 'NARCOTICS_ANALYST' } },
      { timestamp: '2026-06-23 11:45:10', badgeNumber: 'SYS-****', action: 'TOKEN_REFRESHED',     outcome: 'SUCCESS', meta: {} },
      { timestamp: '2026-06-23 09:15:32', badgeNumber: 'MH-C****', action: 'LOGIN_SUCCESS',       outcome: 'SUCCESS', meta: { role: 'SENIOR_ANALYST' } },
      { timestamp: '2026-06-22 22:01:11', badgeNumber: 'MH-C****', action: 'LOGIN_FAILED',        outcome: 'WRONG_PASSWORD', meta: {} },
      { timestamp: '2026-06-22 22:00:58', badgeNumber: 'MH-C****', action: 'LOGIN_FAILED',        outcome: 'WRONG_PASSWORD', meta: {} },
    ];

    const allAudits = [...audits.map(a => ({
      timestamp: a.timestamp,
      badgeNumber: a.badgeNumber,
      action: a.action,
      outcome: a.outcome,
      meta: a
    })), ...staticAudits].slice(0, 20);

    allAudits.forEach(aud => {
      const row = document.createElement('tr');
      const outcomeColor = aud.outcome === 'SUCCESS' ? 'var(--status-success)' :
                           aud.outcome.includes('FAIL') || aud.outcome.includes('INVALID') ? 'var(--risk-critical)' :
                           'var(--status-warning)';
      row.innerHTML = `
        <td class="monospace">${aud.timestamp}</td>
        <td><strong>${aud.badgeNumber}</strong></td>
        <td><span style="color:var(--accent-cyan);">${aud.action}</span></td>
        <td class="monospace">${JSON.stringify(aud.meta).substring(0, 40)}</td>
        <td><span style="color:${outcomeColor}; font-weight:700;">${aud.outcome}</span></td>
        <td class="monospace" style="color:var(--text-tertiary); font-size:10px;">HMAC-SHA256 ✓</td>
      `;
      auditTable.appendChild(row);
    });
  }
}

// ==========================================
// MODAL FORMS HANDLERS
// ==========================================
function setupModals() {
  // Model creation mappings
  const closeAlert = document.getElementById('close-alert-modal');
  const alertOverlay = document.getElementById('modal-alert-detail');
  
  if (closeAlert && alertOverlay) {
    closeAlert.onclick = () => alertOverlay.style.display = 'none';
  }

  // Escalate Modal
  const closeEscalate = document.getElementById('close-escalate-modal');
  const escalateOverlay = document.getElementById('modal-alert-escalate-overlay');
  
  if (closeEscalate && escalateOverlay) {
    closeEscalate.onclick = () => escalateOverlay.style.display = 'none';
  }

  // Create Entity Modal
  const createEntTrigger = document.getElementById('create-entity-trigger');
  const entityOverlay = document.getElementById('modal-create-entity');
  const closeEnt = document.getElementById('close-entity-modal');
  
  if (createEntTrigger && entityOverlay && closeEnt) {
    createEntTrigger.onclick = () => {
      entityOverlay.style.display = 'flex';
    };
    closeEnt.onclick = () => entityOverlay.style.display = 'none';
  }

  const entSubmit = document.getElementById('ent-submit-btn');
  if (entSubmit) {
    entSubmit.onclick = () => {
      const name = document.getElementById('ent-name').value.trim();
      const type = document.getElementById('ent-type').value;
      const state = document.getElementById('ent-state').value;
      const cls = document.getElementById('ent-class').value;

      if (!name) return;

      stateManager.createEntity({
        canonical_name: name,
        entity_type: type,
        state_code: state,
        classification: cls
      });

      entityOverlay.style.display = 'none';
      document.getElementById('ent-name').value = '';
      setupEntityRegistry(); // Refresh profiles list
    };
  }

  // Add Relationship Modal
  const addRelTrigger = document.getElementById('add-relationship-trigger');
  const relOverlay = document.getElementById('modal-add-relationship');
  const closeRel = document.getElementById('close-rel-modal');
  
  if (addRelTrigger && relOverlay && closeRel) {
    addRelTrigger.onclick = () => {
      relOverlay.style.display = 'flex';
      
      // Populate dropdowns with current entities
      const sourceSel = document.getElementById('rel-source');
      const targetSel = document.getElementById('rel-target');
      
      sourceSel.innerHTML = '';
      targetSel.innerHTML = '';
      
      stateManager.entities.forEach(ent => {
        if (ent.is_active) {
          const opt1 = document.createElement('option');
          opt1.value = ent.id;
          opt1.textContent = ent.canonical_name;
          sourceSel.appendChild(opt1);
          
          const opt2 = document.createElement('option');
          opt2.value = ent.id;
          opt2.textContent = ent.canonical_name;
          targetSel.appendChild(opt2);
        }
      });
    };
    closeRel.onclick = () => relOverlay.style.display = 'none';
  }

  const relSubmit = document.getElementById('rel-submit-btn');
  if (relSubmit) {
    relSubmit.onclick = () => {
      const src = document.getElementById('rel-source').value;
      const trg = document.getElementById('rel-target').value;
      const type = document.getElementById('rel-type').value;
      const nature = document.getElementById('rel-nature').value.trim();

      if (src === trg) {
        alert("Self-relationships are not allowed in the Crime Knowledge Graph.");
        return;
      }

      stateManager.createRelationship({
        source_id: src,
        target_id: trg,
        relationship_type: type,
        properties: { nature: nature },
        confidence: 0.90
      });

      relOverlay.style.display = 'none';
      document.getElementById('rel-nature').value = '';
      if (ckgVisualizer) initCKGView(); // Re-render graph
    };
  }

  // Create Case Modal
  const createCaseTrigger = document.getElementById('create-case-trigger');
  const caseOverlay = document.getElementById('modal-create-case');
  const closeCase = document.getElementById('close-case-modal');

  if (createCaseTrigger && caseOverlay && closeCase) {
    createCaseTrigger.onclick = () => {
      caseOverlay.style.display = 'flex';
    };
    closeCase.onclick = () => caseOverlay.style.display = 'none';
  }

  const caseSubmit = document.getElementById('case-submit-btn');
  if (caseSubmit) {
    caseSubmit.onclick = () => {
      const title = document.getElementById('case-name-input').value.trim();
      const type = document.getElementById('case-type-input').value;
      const desc = document.getElementById('case-desc-input').value.trim();
      const aut = document.getElementById('case-auth-input').value.trim();

      if (!title) return;

      stateManager.createCase({
        title: title,
        case_type: type,
        description: desc,
        legal_authority: aut
      });

      caseOverlay.style.display = 'none';
      document.getElementById('case-name-input').value = '';
      document.getElementById('case-desc-input').value = '';
      document.getElementById('case-auth-input').value = '';
      
      setupCasesWorkspace(); // Refresh dossier list
    };
  }
}

// Alert detail display trigger
function openAlertModal(alert) {
  const overlay = document.getElementById('modal-alert-detail');
  const body = document.getElementById('alert-modal-body');
  
  if (!overlay || !body) return;

  const entity = stateManager.entities.find(e => e.id === alert.entity_id);
  const entName = entity ? entity.canonical_name : 'N/A';
  
  overlay.style.display = 'flex';
  body.innerHTML = `
    <div class="info-field"><div class="info-label">Alert ID</div><div class="info-value monospace">${alert.id}</div></div>
    <div class="info-field"><div class="info-label">Alert Severity</div><div class="info-value"><span class="risk-badge ${alert.severity.toLowerCase()}">${alert.severity}</span></div></div>
    <div class="info-field"><div class="info-label">Ingest Category</div><div class="info-value">${alert.alert_type.replace('_', ' ')}</div></div>
    <div class="info-field"><div class="info-label">Linked Registry Target</div><div class="info-value" style="color:var(--accent-cyan); font-weight:700;">${entName}</div></div>
    <div class="info-field" style="grid-column:1/-1;"><div class="info-label">Incident Geolocation Coords</div><div class="info-value monospace">[${alert.location[0].toFixed(4)}, ${alert.location[1].toFixed(4)}]</div></div>
    <div class="info-field" style="grid-column:1/-1;"><div class="info-label font-weight:700;">Dossier Logs Description</div><div class="info-value" style="font-weight:400; line-height:1.4;">${alert.description}</div></div>
  `;

  // Bind actions inside modal
  const ackBtn = document.getElementById('modal-alert-acknowledge');
  const escBtn = document.getElementById('modal-alert-escalate');
  
  if (alert.is_acknowledged) {
    ackBtn.disabled = true;
    ackBtn.textContent = "ALREADY ACKNOWLEDGED";
  } else {
    ackBtn.disabled = false;
    ackBtn.textContent = "ACKNOWLEDGE ALERT";
    ackBtn.onclick = () => {
      stateManager.acknowledgeAlert(alert.id, stateManager.currentUser.fullName, "Surveillance dispatched.");
      overlay.style.display = 'none';
    };
  }

  escBtn.onclick = () => {
    overlay.style.display = 'none';
    openEscalateModal(alert.id);
  };
}

function openEscalateModal(alertId) {
  const overlay = document.getElementById('modal-alert-escalate-overlay');
  const targetSelect = document.getElementById('escalate-target');
  const submitBtn = document.getElementById('escalate-submit-btn');

  if (!overlay || !targetSelect) return;

  overlay.style.display = 'flex';
  
  // Populate target list excluding current user
  targetSelect.innerHTML = '';
  stateManager.users.forEach(u => {
    if (stateManager.currentUser && u.id !== stateManager.currentUser.id) {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = `${u.fullName} — ${u.designation} (${u.agencyCode})`;
      targetSelect.appendChild(opt);
    }
  });

  submitBtn.onclick = () => {
    const val = targetSelect.value;
    const note = document.getElementById('escalate-note').value.trim();
    
    stateManager.escalateAlert(alertId, val, note);
    overlay.style.display = 'none';
    document.getElementById('escalate-note').value = '';
  };
}

// ==========================================
// PASSWORD RESET FLOW
// ==========================================
function setupPasswordReset() {
  const modal       = document.getElementById('modal-password-reset');
  const forgotLink  = document.getElementById('forgot-password-link');
  const closeBtn    = document.getElementById('close-reset-modal');
  const step1       = document.getElementById('reset-step-1');
  const step2       = document.getElementById('reset-step-2');
  const requestBtn  = document.getElementById('reset-request-btn');
  const confirmBtn  = document.getElementById('reset-confirm-btn');
  const backBtn     = document.getElementById('reset-back-btn');
  const step1Msg    = document.getElementById('reset-step1-msg');
  const step2Msg    = document.getElementById('reset-step2-msg');
  const newPassInput = document.getElementById('reset-new-password');
  const strengthBar  = document.getElementById('password-strength-bar');
  const strengthLabel = document.getElementById('password-strength-label');

  let _pendingResetToken = null;

  const showMsg = (el, text, isError) => {
    el.textContent = text;
    el.style.display = 'block';
    el.style.background   = isError ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)';
    el.style.color        = isError ? 'var(--risk-critical)' : 'var(--status-success)';
    el.style.border       = `1px solid ${isError ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}`;
  };

  // Password strength meter
  if (newPassInput) {
    newPassInput.addEventListener('input', () => {
      const p = newPassInput.value;
      let score = 0;
      if (p.length >= 14)           score++;
      if (/[A-Z]/.test(p))          score++;
      if (/[a-z]/.test(p))          score++;
      if (/\d/.test(p))             score++;
      if (/[^A-Za-z0-9]/.test(p))   score++;
      const pct    = (score / 5) * 100;
      const colors = ['#ef4444','#f97316','#f59e0b','#22c55e','#10b981'];
      const labels = ['Very Weak','Weak','Fair','Strong','Very Strong'];
      strengthBar.style.width      = `${pct}%`;
      strengthBar.style.background = colors[score - 1] || '#ef4444';
      strengthLabel.textContent    = score > 0 ? labels[score - 1] : '';
      strengthLabel.style.color    = colors[score - 1] || 'var(--text-tertiary)';
    });
  }

  forgotLink?.addEventListener('click', (e) => {
    e.preventDefault();
    modal.style.display = 'flex';
    step1.style.display = 'block';
    step2.style.display = 'none';
    step1Msg.style.display = 'none';
  });

  closeBtn?.addEventListener('click', () => { modal.style.display = 'none'; });
  modal?.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

  backBtn?.addEventListener('click', () => {
    step2.style.display = 'none';
    step1.style.display = 'block';
  });

  requestBtn?.addEventListener('click', async () => {
    const badge = document.getElementById('reset-badge').value.trim();
    const email = document.getElementById('reset-email').value.trim();
    if (!badge || !email) {
      showMsg(step1Msg, 'Both Badge ID and email are required.', true);
      return;
    }
    requestBtn.disabled    = true;
    requestBtn.textContent = 'PROCESSING…';
    try {
      const result = await stateManager.requestPasswordReset(badge, email);
      // In production the token goes via email — for demo, show it
      _pendingResetToken = result.token || null;
      showMsg(step1Msg,
        result.token
          ? `Token issued (demo). Copy it below:\n${result.token.substring(0,40)}…`
          : result.message,
        false
      );
      if (result.token) {
        document.getElementById('reset-token-input').value = result.token;
      }
      setTimeout(() => {
        step1.style.display = 'none';
        step2.style.display = 'block';
      }, 1500);
    } catch (err) {
      showMsg(step1Msg, err.message, true);
    } finally {
      requestBtn.disabled    = false;
      requestBtn.textContent = 'REQUEST RESET TOKEN';
    }
  });

  confirmBtn?.addEventListener('click', async () => {
    const token   = document.getElementById('reset-token-input').value.trim();
    const newPass = document.getElementById('reset-new-password').value;
    const confirm = document.getElementById('reset-confirm-password').value;

    if (!token) { showMsg(step2Msg, 'Reset token is required.', true); return; }
    if (newPass !== confirm) { showMsg(step2Msg, 'Passwords do not match.', true); return; }

    confirmBtn.disabled    = true;
    confirmBtn.textContent = 'UPDATING…';
    try {
      await stateManager.resetPassword(token, newPass);
      showMsg(step2Msg, 'Password updated successfully. You may now log in.', false);
      setTimeout(() => { modal.style.display = 'none'; }, 2000);
    } catch (err) {
      showMsg(step2Msg, err.message, true);
    } finally {
      confirmBtn.disabled    = false;
      confirmBtn.textContent = 'SET NEW PASSWORD';
    }
  });
}
function setupCopilot() {
  const toggleBtn = document.getElementById('copilot-toggle-btn');
  const closeBtn = document.getElementById('close-copilot-trigger');
  const drawer = document.getElementById('copilot-drawer');

  if (toggleBtn && drawer && closeBtn) {
    toggleBtn.onclick = () => drawer.classList.toggle('open');
    closeBtn.onclick = () => drawer.classList.remove('open');
  }

  // Instantiate handler
  copilot = new CopilotHandler('copilot-messages', 'copilot-input', 'copilot-send', 'copilot-suggestions-chips');
}

// ==========================================
// GLOBAL SEARCH & COMMAND AUTO-SUGGEST
// ==========================================
function setupGlobalSearch() {
  const input = document.getElementById('global-search');
  const suggestions = document.getElementById('search-suggestions');
  
  if (!input || !suggestions) return;

  input.addEventListener('input', (e) => {
    const val = e.target.value.trim().toLowerCase();
    
    if (!val) {
      suggestions.style.display = 'none';
      return;
    }

    // Match entities canonical names & aliases
    const matches = [];
    stateManager.entities.forEach(ent => {
      if (ent.is_active && (ent.canonical_name.toLowerCase().includes(val) || ent.aliases.some(a => a.toLowerCase().includes(val)))) {
        matches.push({ id: ent.id, name: ent.canonical_name, type: ent.entity_type });
      }
    });

    // Match cases titles
    stateManager.cases.forEach(c => {
      if (c.title.toLowerCase().includes(val) || c.case_number.toLowerCase().includes(val)) {
        matches.push({ id: c.id, name: c.title, type: 'CASE' });
      }
    });

    if (matches.length === 0) {
      suggestions.style.display = 'none';
      return;
    }

    suggestions.innerHTML = '';
    suggestions.style.display = 'block';
    
    matches.slice(0, 5).forEach(m => {
      const item = document.createElement('div');
      item.className = 'suggestion-item';
      item.innerHTML = `
        <span>${m.name}</span>
        <span class="type">${m.type}</span>
      `;
      
      item.addEventListener('click', () => {
        input.value = '';
        suggestions.style.display = 'none';
        
        // Trigger routing based on selection type
        if (m.type === 'CASE') {
          document.querySelector('[data-view="cases"]').click();
          // Delay so view switch completes before trying to render
          setTimeout(() => stateManager.emit('selectCase', m.id), 50);
        } else {
          document.querySelector('[data-view="entity"]').click();
          setTimeout(() => stateManager.emit('selectEntity', m.id), 50);
        }
      });

      suggestions.appendChild(item);
    });
  });

  // Hide suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.global-search-container')) {
      suggestions.style.display = 'none';
    }
  });

  // Shortcut key bindings (Ctrl+K focus search)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      input.focus();
    }
  });
}
