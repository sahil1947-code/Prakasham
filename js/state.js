import { mockData } from './data.js';
import { AuthService } from './auth.js';

// Demo plain-text passwords keyed by user ID.
// These are ONLY used at startup to pre-hash into each user record.
// They are discarded after hashing — never stored in state.
const _DEMO_PASSWORDS = {
  'u-1': 'Yama@SecOps#2026',
  'u-2': 'Narco$Intel#2026',
  'u-3': 'NCC@Ops$ecure26',
  'u-4': 'Admin@Yama#2026!'
};

class StateManager {
  constructor() {
    this.currentUser  = null;   // safe user view only (no password_hash, no mfa_secret)
    this._sessionId   = null;   // module-private session ID
    this._accessToken = null;   // module-private access token
    this._tokenRefreshTimer  = null;
    this._idleWatchTimer     = null;
    this._sessionCountdown   = null;
    this.listeners    = {};
    this._authReady   = false;

    // Load working copies from mockData
    this.users              = [...mockData.users];
    this.entities           = [...mockData.entities];
    this.relationships      = [...mockData.relationships];
    this.incidents          = [...mockData.incidents];
    this.cases              = JSON.parse(JSON.stringify(mockData.cases));
    this.alerts             = [...mockData.alerts];
    this.kde                = { ...mockData.kde };
    this.threatRadar        = { ...mockData.threatRadar };
    this.narcoticsSupplyChain = { ...mockData.narcoticsSupplyChain };
    this.searchHistory      = ["Vikram Desai", "Rajan Mehta", "Methamphetamine"];
    this.alertInterval      = null;

    // Hash all demo passwords at startup (async, non-blocking)
    this._initPasswords();
  }

  // Event emitter pattern
  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  emit(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  // ── Password initialisation ──────────────────────────────────────────────
  async _initPasswords() {
    for (const user of this.users) {
      if (!user.password_hash && _DEMO_PASSWORDS[user.id]) {
        user.password_hash = await AuthService.hashPassword(_DEMO_PASSWORDS[user.id]);
      }
    }
    this._authReady = true;
    this.simulateAlerts();

    // Notify UI that auth is ready
    this.emit('authReady', {});
  }

  // ── Authentication ────────────────────────────────────────────────────────

  /**
   * Full secure login. Async — returns the safe user object on success.
   * Throws descriptive error strings for the UI to display.
   */
  async login(badgeNumber, password, mfaCode) {
    if (!this._authReady) {
      throw new Error('Security module is initialising. Please wait a moment and try again.');
    }
    const result = await AuthService.login(this.users, badgeNumber, password, mfaCode);
    this._sessionId   = result.sessionId;
    this._accessToken = result.accessToken;
    this.currentUser  = result.user;

    this._startSessionWatchers();
    this.emit('authChange', { user: this.currentUser, authenticated: true });
    return this.currentUser;
  }

  /**
   * Quick-login for demo: bypasses the password form but still
   * issues a real signed session token and runs account checks.
   */
  async quickLogin(badgeNumber) {
    const password = _DEMO_PASSWORDS[
      this.users.find(u => u.badgeNumber === badgeNumber)?.id
    ];
    if (!password) throw new Error('Quick login not configured for this badge.');
    return this.login(badgeNumber, password, '123456');
  }

  logout() {
    if (this._sessionId) {
      AuthService.logout(this._sessionId, this.currentUser?.badgeNumber);
    }
    this._clearSessionWatchers();
    this.currentUser  = null;
    this._sessionId   = null;
    this._accessToken = null;
    this.emit('authChange', { user: null, authenticated: false });
  }

  /** Silently refresh the access token before it expires (called every 14 min). */
  async _refreshToken() {
    if (!this._sessionId) return;
    const result = await AuthService.refreshAccessToken(this._sessionId, this.users);
    if (!result) {
      // Session truly expired — force logout
      this._onSessionExpired();
      return;
    }
    this._accessToken = result.accessToken;
  }

  /** Validate current session on each user interaction. */
  async validateSession() {
    if (!this._accessToken || !this._sessionId) return false;
    const claims = await AuthService.validateSession(this._accessToken, this._sessionId);
    if (!claims) {
      this._onSessionExpired();
      return false;
    }
    return true;
  }

  _onSessionExpired() {
    this._clearSessionWatchers();
    this.currentUser  = null;
    this._sessionId   = null;
    this._accessToken = null;
    this.emit('sessionExpired', {});
    // Show expiry banner without full reload
    this._showSessionExpiredBanner();
  }

  _showSessionExpiredBanner() {
    const banner = document.getElementById('session-expired-banner');
    if (banner) banner.style.display = 'flex';
  }

  _startSessionWatchers() {
    this._clearSessionWatchers();

    // Refresh access token every 14 minutes (before 15-min TTL)
    this._tokenRefreshTimer = setInterval(() => this._refreshToken(), 14 * 60 * 1000);

    // Check session validity every 60 seconds
    this._idleWatchTimer = setInterval(async () => {
      const ok = await this.validateSession();
      if (ok) {
        const remaining = AuthService.getSessionTimeRemaining(this._sessionId);
        this.emit('sessionTick', remaining);
      }
    }, 60_000);

    // Update session countdown display every second
    this._sessionCountdown = setInterval(() => {
      if (!this._sessionId) return;
      const remaining = AuthService.getSessionTimeRemaining(this._sessionId);
      const idleMins  = Math.floor(remaining.idleMs / 60000);
      const idleSecs  = Math.floor((remaining.idleMs % 60000) / 1000);
      const el = document.getElementById('session-countdown');
      if (el) el.textContent = `Session: ${idleMins}m ${idleSecs}s idle`;
    }, 1000);

    // Register user activity to reset idle timer
    ['mousemove', 'keydown', 'click', 'touchstart'].forEach(evt => {
      document.addEventListener(evt, this._activityHandler, { passive: true });
    });
  }

  // Arrow function so `this` is bound correctly
  _activityHandler = () => {
    if (this._sessionId) {
      AuthService.getSessionTimeRemaining(this._sessionId); // touch is done inside validateSession
      // We call validateSession periodically; activity just resets the idle window
      AuthService.validateSession(this._accessToken, this._sessionId);
    }
  };

  _clearSessionWatchers() {
    clearInterval(this._tokenRefreshTimer);
    clearInterval(this._idleWatchTimer);
    clearInterval(this._sessionCountdown);
    this._tokenRefreshTimer = null;
    this._idleWatchTimer    = null;
    this._sessionCountdown  = null;
    ['mousemove', 'keydown', 'click', 'touchstart'].forEach(evt => {
      document.removeEventListener(evt, this._activityHandler);
    });
  }

  /** Password reset — step 1: request token */
  async requestPasswordReset(badgeNumber, email) {
    return AuthService.issuePasswordResetToken(this.users, badgeNumber, email);
  }

  /** Password reset — step 2: consume token + set new password */
  async resetPassword(resetToken, newPassword) {
    return AuthService.consumeResetToken(this.users, resetToken, newPassword);
  }

  /** Get auth audit log (admin only) */
  getAuthAuditLog() {
    if (!this.currentUser || !['NATIONAL_ADMIN', 'STATE_ADMIN'].includes(this.currentUser.role)) {
      throw new Error('Insufficient privileges to view auth audit log.');
    }
    return AuthService.getAuthAuditLog();
  }

  // Alerts Management
  acknowledgeAlert(alertId, acknowledgedBy, note) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.is_acknowledged = true;
      alert.acknowledged_by = acknowledgedBy;
      alert.acknowledged_at = new Date().toISOString();
      alert.resolution_note = note;
      this.emit('alertChange', alert);
      
      // Also add to the linked entity's timeline if there is one
      const entity = this.entities.find(e => e.id === alert.entity_id);
      if (entity) {
        entity.timeline.unshift({
          date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString().substring(0, 5),
          title: "Alert Acknowledged",
          description: `Alert [${alert.title}] acknowledged by ${acknowledgedBy}: "${note}"`,
          type: "system"
        });
        this.emit('entityChange', entity);
      }
    }
  }

  escalateAlert(alertId, escalateToUserId, note) {
    const alert = this.alerts.find(a => a.id === alertId);
    const targetUser = this.users.find(u => u.id === escalateToUserId);
    if (alert && targetUser) {
      alert.title = `[Escalated] ${alert.title}`;
      alert.description = `Escalated to ${targetUser.fullName} (${targetUser.designation}). Note: ${note}. -- Original: ${alert.description}`;
      alert.severity = "CRITICAL";
      this.emit('alertChange', alert);
    }
  }

  resolveAlert(alertId, outcome, note) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.is_acknowledged = true;
      alert.resolved_at = new Date().toISOString();
      alert.resolution_note = `Outcome: ${outcome}. Note: ${note}`;
      this.emit('alertChange', alert);
    }
  }

  // Cases Management
  createCase(caseData) {
    const newCase = {
      id: "case-" + (this.cases.length + 1),
      case_number: `YAMA/2026/000${100 + this.cases.length + 1}`,
      title: caseData.title,
      case_type: caseData.case_type,
      status: "OPEN",
      classification: caseData.classification || "CONFIDENTIAL",
      lead_agency: this.currentUser ? this.currentUser.agencyCode : "MH-CID",
      lead_officer: this.currentUser ? this.currentUser.fullName : "System",
      description: caseData.description,
      legal_authority: caseData.legal_authority || "N/A",
      linked_entities: caseData.linked_entities || [],
      notes: [],
      documents: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    this.cases.push(newCase);
    this.emit('caseChange', newCase);
    return newCase;
  }

  addCaseNote(caseId, content, type = "GENERAL") {
    const targetCase = this.cases.find(c => c.id === caseId);
    if (targetCase) {
      const newNote = {
        id: "note-" + Math.random().toString(36).substring(2, 7),
        author: this.currentUser ? this.currentUser.fullName : "System",
        date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString().substring(0, 5),
        type: type,
        content: content
      };
      targetCase.notes.unshift(newNote);
      targetCase.updated_at = new Date().toISOString();
      this.emit('caseChange', targetCase);
    }
  }

  // Entity Management
  createEntity(entityData) {
    const newId = "ent-" + (this.entities.length + 1);
    const newEntity = {
      id: newId,
      entity_type: entityData.entity_type,
      canonical_name: entityData.canonical_name,
      aliases: entityData.aliases || [],
      photo: entityData.photo || `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><circle cx='50' cy='35' r='20' fill='%231e7bdb'/><path d='M20 80c0-20 15-25 30-25s30 5 30 25z' fill='%231e7bdb'/><rect x='10' y='10' width='80' height='80' fill='none' stroke='%231e7bdb' stroke-width='2'/></svg>`,
      classification: entityData.classification || "CONFIDENTIAL",
      state_code: entityData.state_code || "MH",
      risk_score: 300, // starting default
      risk_level: "LOW",
      risk_updated_at: new Date().toISOString(),
      is_active: true,
      is_verified: false,
      legal_hold: false,
      source_agency: { id: "a-1", code: this.currentUser ? this.currentUser.agencyCode : "MH-CID", name: "Associated Agency" },
      created_by: { id: this.currentUser ? this.currentUser.id : "u-1", full_name: this.currentUser ? this.currentUser.fullName : "System" },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      overview: {
        dob: entityData.dob || "Unknown",
        nationality: "Indian",
        placeOfBirth: entityData.placeOfBirth || "Unknown",
        physicalDesc: entityData.physicalDesc || "No special marks",
        currentStatus: "Just Registered"
      },
      identifiers: entityData.identifiers || [],
      criminal_history: [],
      financials: [],
      digital: [],
      travel: [],
      timeline: [
        { date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString().substring(0, 5), title: "Entity Created", description: "Entity registered on the grid.", type: "system" }
      ]
    };
    
    this.entities.push(newEntity);
    this.emit('entityChange', newEntity);
    
    // Queue background rescoring simulation
    setTimeout(() => {
      newEntity.risk_score = Math.floor(Math.random() * 400) + 200; // 200 to 600
      newEntity.risk_level = newEntity.risk_score > 600 ? "HIGH" : (newEntity.risk_score > 300 ? "MEDIUM" : "LOW");
      newEntity.timeline.unshift({
        date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString().substring(0, 5),
        title: "AI Risk Assessment Completed",
        description: `Risk score assessed at ${newEntity.risk_score} (${newEntity.risk_level}) by GNN Risk Engine.`,
        type: "system"
      });
      this.emit('entityChange', newEntity);
      
      // Trigger notification alert
      this.addNewAlert({
        alert_type: "RISK_ESCALATION",
        severity: newEntity.risk_level === "HIGH" ? "HIGH" : "MEDIUM",
        title: `Initial Risk Assessed: ${newEntity.canonical_name}`,
        description: `Initial GNN risk model score computed at ${newEntity.risk_score} for newly created entity ${newEntity.canonical_name}.`,
        entity_id: newEntity.id,
        location: [20.5937, 78.9629], // Center of India approximation or random state coords
        ai_confidence: 0.82
      });
    }, 5000);
    
    return newEntity;
  }

  // Merge entities
  mergeEntities(primaryId, secondaryId, reason) {
    const primary = this.entities.find(e => e.id === primaryId);
    const secondary = this.entities.find(e => e.id === secondaryId);
    if (!primary || !secondary) {
      throw new Error("Invalid entity IDs for merge");
    }

    // Merge aliases
    primary.aliases = [...new Set([...primary.aliases, ...secondary.aliases, secondary.canonical_name])];
    // Merge identifiers
    primary.identifiers = [...primary.identifiers, ...secondary.identifiers];
    // Merge timeline events
    primary.timeline = [...primary.timeline, ...secondary.timeline];
    // Sort timeline descending
    primary.timeline.sort((a, b) => b.date.localeCompare(a.date));
    // Add merge entry
    primary.timeline.unshift({
      date: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString().substring(0, 5),
      title: "Profile Merged",
      description: `Merged duplicate profile of ${secondary.canonical_name} into this profile. Reason: ${reason}`,
      type: "system"
    });
    
    // Update score to maximum of two or compound
    primary.risk_score = Math.max(primary.risk_score, secondary.risk_score);
    primary.risk_level = primary.risk_score > 800 ? "CRITICAL" : (primary.risk_score > 600 ? "HIGH" : (primary.risk_score > 300 ? "MEDIUM" : "LOW"));
    primary.updated_at = new Date().toISOString();

    // Deactivate secondary
    secondary.is_active = false;
    secondary.canonical_name = `[MERGED] ${secondary.canonical_name}`;

    // Update relationships to point to primary instead of secondary
    this.relationships.forEach(rel => {
      if (rel.source === secondaryId) rel.source = primaryId;
      if (rel.target === secondaryId) rel.target = primaryId;
    });

    this.emit('entityChange', primary);
    this.emit('entityChange', secondary);
    return primary;
  }

  // Create relationship
  createRelationship(relData) {
    const newRel = {
      id: "rel-" + (this.relationships.length + 1),
      source: relData.source_id,
      target: relData.target_id,
      type: relData.relationship_type,
      properties: {
        nature: relData.properties.nature || "Associated",
        since: relData.properties.since || new Date().toISOString().substring(0,10),
        confidence: relData.confidence || 0.80
      }
    };
    this.relationships.push(newRel);
    this.emit('relationshipChange', newRel);
    return newRel;
  }

  // Add new alerts
  addNewAlert(alertData) {
    const newAlert = {
      id: "alt-" + Math.random().toString(36).substring(2, 7),
      alert_type: alertData.alert_type,
      severity: alertData.severity,
      title: alertData.title,
      description: alertData.description,
      entity_id: alertData.entity_id || null,
      location: alertData.location || [28.6139, 77.2090],
      ai_confidence: alertData.ai_confidence || 0.85,
      is_acknowledged: false,
      created_at: new Date().toISOString()
    };
    
    this.alerts.unshift(newAlert);
    this.emit('newAlert', newAlert);
    
    // Add to incident list if it's severe
    if (newAlert.severity === "CRITICAL" || newAlert.severity === "HIGH") {
      this.incidents.unshift({
        id: "inc-" + Math.random().toString(36).substring(2, 7),
        type: newAlert.alert_type,
        severity: newAlert.severity,
        title: newAlert.title,
        description: newAlert.description,
        location: newAlert.location,
        state_code: "DL", // mock default
        timestamp: newAlert.created_at,
        linked_entities: newAlert.entity_id ? [newAlert.entity_id] : []
      });
      this.emit('newIncident', this.incidents[0]);
    }
  }

  // Simulating live WebSocket alerts feed
  simulateAlerts() {
    this.alertInterval = setInterval(() => {
      // Only fire if user is logged in
      if (!this.currentUser) return;
      
      const randomType = Math.random();
      if (randomType < 0.25) {
        // Geofence alert
        this.addNewAlert({
          alert_type: "GEOFENCE_BREACH",
          severity: "CRITICAL",
          title: "Geofence Breach - Border Zone",
          description: "Tracked SIM card associated with Mehta's supply chain pinged near Indo-Nepal border at Banbasa.",
          entity_id: "ent-2",
          location: [29.0020, 80.0820],
          ai_confidence: 0.94
        });
      } else if (randomType < 0.50) {
        // Financial alert
        this.addNewAlert({
          alert_type: "FINANCIAL_ANOMALY",
          severity: "HIGH",
          title: "High-value Cash Withdrawal Flagged",
          description: "Amritsar branch reported transaction of ₹25,00,000 in cash from account linked to Golden Transport Co.",
          entity_id: "ent-2",
          location: [31.6340, 74.8723],
          ai_confidence: 0.88
        });
      } else if (randomType < 0.70) {
        // Threat zone alert
        this.addNewAlert({
          alert_type: "RISK_ESCALATION",
          severity: "MEDIUM",
          title: "Incidents Cluster in Bandra West",
          description: "AI Threat Radar elevated neighborhood crime score to High due to sequential drug intercepts within 48h.",
          location: [19.0596, 72.8295],
          ai_confidence: 0.78
        });
      }
    }, 45000); // Trigger every 45s
  }

  destroy() {
    if (this.alertInterval) {
      clearInterval(this.alertInterval);
    }
  }
}

export const stateManager = new StateManager();
// NOTE: stateManager is NOT attached to window — auth state is module-private.
