// YAMA-NET AI Copilot chat response simulation
import { stateManager } from './state.js';

export class CopilotHandler {
  constructor(chatContainerId, inputId, sendBtnId, suggestionsContainerId) {
    this.container = document.getElementById(chatContainerId);
    this.input = document.getElementById(inputId);
    this.sendBtn = document.getElementById(sendBtnId);
    this.suggestionsContainer = document.getElementById(suggestionsContainerId);
    
    this.context = {
      activeEntityId: null,
      activeCaseId: null
    };

    this.init();
  }

  init() {
    if (!this.container || !this.input || !this.sendBtn) return;

    this.sendBtn.addEventListener('click', () => this.handleSend());
    this.input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSend();
    });

    // Event listener for suggestions click
    if (this.suggestionsContainer) {
      this.suggestionsContainer.addEventListener('click', (e) => {
        const chip = e.target.closest('.suggestion-chip');
        if (chip) {
          this.input.value = chip.textContent;
          this.handleSend();
        }
      });
    }
  }

  // Called directly by app.js — avoids event loop issues
  setEntityContext(id) {
    this.context.activeEntityId = id;
    const ent = stateManager.entities.find(e => e.id === id);
    if (ent) {
      this.updateSuggestions([
        `Who is ${ent.canonical_name}?`,
        `Generate brief for ${ent.canonical_name}`,
        `Show ${ent.canonical_name} network connections`
      ]);
    }
  }

  setCaseContext(id) {
    this.context.activeCaseId = id;
    const c = stateManager.cases.find(c => c.id === id);
    if (c) {
      this.updateSuggestions([
        `Summarize ${c.title}`,
        `Who are the suspects in ${c.title}?`,
        `Show evidence for ${c.case_number}`
      ]);
    }
  }

  handleSend() {
    const text = this.input.value.trim();
    if (!text) return;

    this.addBubble(text, 'user');
    this.input.value = '';
    
    // Show typing loader
    const loadingId = this.addTypingIndicator();
    
    setTimeout(() => {
      this.removeTypingIndicator(loadingId);
      const response = this.generateResponse(text);
      this.addBubble(response.text, 'agent', response.citations, response.action);
      this.updateSuggestions(response.suggestions);
    }, 1200);
  }

  addBubble(text, sender, citations = null, action = null) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    
    // Parse formatting (e.g. bold markdown)
    let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    formattedText = formattedText.replace(/\n/g, '<br>');
    bubble.innerHTML = formattedText;
    
    if (citations) {
      const citeDiv = document.createElement('div');
      citeDiv.className = 'copilot-citations';
      citeDiv.innerHTML = `Sources: <strong>${citations}</strong>`;
      bubble.appendChild(citeDiv);
    }

    if (action) {
      const actBtn = document.createElement('button');
      actBtn.className = 'btn-yama primary';
      actBtn.style.marginTop = '8px';
      actBtn.style.width = '100%';
      actBtn.style.fontSize = '10px';
      actBtn.innerHTML = action.label;
      actBtn.onclick = action.callback;
      bubble.appendChild(actBtn);
    }
    
    this.container.appendChild(bubble);
    this.container.scrollTop = this.container.scrollHeight;
  }

  addTypingIndicator() {
    const indicator = document.createElement('div');
    const id = 'typing-' + Math.random().toString(36).substring(2, 7);
    indicator.id = id;
    indicator.className = 'chat-bubble agent';
    indicator.innerHTML = '<span style="color:var(--text-secondary)">AI Copilot is traversing the grid...</span>';
    this.container.appendChild(indicator);
    this.container.scrollTop = this.container.scrollHeight;
    return id;
  }

  removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  generateResponse(query) {
    const lower = query.toLowerCase();
    
    // Suggestion updates
    let suggestions = [];
    let citations = 'CKG Graph Store / ElasticSearch';
    let responseText = '';
    let action = null;

    if (lower.includes('vikram') || lower.includes('desai')) {
      const ent = stateManager.entities.find(e => e.id === 'ent-1');
      responseText = `**Vikram Desai** is a high-risk (Score: ${ent.risk_score}) target operating in Mumbai. He is the de-facto leader of the **Western Crime Syndicate** gang and controls **Western Imports LLC**, a cargo company operating out of Mumbai port.
      
      **Active Leads:**
      - Wire transfers of ₹45,00,000 flagged from Dubai.
      - Regular meetings with Aliasgar Merchant.
      - Associated Case: **Operation Silent Hawk**`;
      
      suggestions = [
        "Show Vikram Desai financials",
        "Generate brief for Vikram Desai",
        "Who is associated with Western Imports LLC?"
      ];
      citations = 'CKG Graph Database / FIU-IND Transaction Logs';
      
      action = {
        label: 'Generate Intelligence Brief (PDF)',
        callback: () => this.simulateBriefGeneration(ent.canonical_name)
      };

    } else if (lower.includes('rajan') || lower.includes('mehta')) {
      const ent = stateManager.entities.find(e => e.id === 'ent-2');
      responseText = `**Rajan Mehta** is a critical-risk (Score: ${ent.risk_score}) narcotics smuggler affiliated with the northern drug channels. 
      
      **Security Briefing:**
      - He is currently Wanted under NDPS Act.
      - An active **Critical Geofence Breach** was triggered at 14:32 IST when a satellite device linked to him pinged near Uttarakhand border.
      - Last known vehicle: Toyota Fortuner (DL-3C-AS-9812).`;

      suggestions = [
        "Locate Rajan Mehta on map",
        "View border geofence coordinates",
        "Show Methamphetamine supply chain"
      ];
      citations = 'NCB Dossier / Secure Satellite Intercepts / LIFE';

      action = {
        label: 'Trace Target Location on Grid Map',
        callback: () => {
          document.querySelector('[data-view="map"]').click();
          setTimeout(() => {
            if (window._lifeMap) window._lifeMap.map.setView([30.1220, 80.1500], 8);
          }, 400);
        }
      };

    } else if (lower.includes('meth') || lower.includes('narcotics') || lower.includes('supply')) {
      responseText = `Trafficking analysis shows the **Methamphetamine supply chain** originates in the Golden Triangle (Myanmar), enters through the **Mizoram Border Transit Point** (where 45.5 kg was seized), runs via Golden Transport Co. in Delhi, and terminates in retail networks across Mumbai and Goa.
      
      **Hawala Flow Identified:**
      Reverse funding flows from Mumbai back to Golden Transport Co, and then via hawala syndicates in Amritsar to Dubai-based brokers.`;

      suggestions = [
        "Show narcotics financials",
        "View trafficking routes on map",
        "Open Consignment Alpha tracing case"
      ];
      citations = 'NIG Ingestion logs / NCB Border Reports';

    } else if (lower.includes('brief') || lower.includes('generate')) {
      // Find active entity context or default
      const entId = this.context.activeEntityId || 'ent-1';
      const ent = stateManager.entities.find(e => e.id === entId);
      return {
        text: `Traversing grid for ${ent.canonical_name}. Initiating brief compiler...`,
        citations: 'YAMA-NET brief assembly daemon',
        suggestions: ["Check case files", "View network graph"],
        action: {
          label: `Assemble PDF Dossier for ${ent.canonical_name}`,
          callback: () => this.simulateBriefGeneration(ent.canonical_name)
        }
      };
    } else if (lower.includes('case') || lower.includes('silent hawk') || lower.includes('operation')) {
      const c = stateManager.cases[0];
      responseText = `**Case Dossier: ${c.title} (${c.case_number})**
      - **Status:** ${c.status} (Classification: ${c.classification})
      - **Lead Officer:** ${c.lead_officer} (${c.lead_agency})
      - **Linked Targets:** Vikram Desai, Western Crime Syndicate, Western Imports LLC.
      - **Summary:** Focuses on eliminating WCS extortion and cargo smuggling rings at Mumbai Docks.`;
      
      suggestions = [
        "Show Case Notes",
        "View Western Crime Syndicate hierarchy"
      ];
      citations = 'cases.investigations metadata store';
    } else {
      responseText = `I can search entity details, trace network hops, analyze supply lines, or generate PDFs. Try asking:
      - *"Who is Vikram Desai?"*
      - *"What is Rajan Mehta's current location?"*
      - *"Summarize the narcotics supply chain"*
      - *"Generate a briefing for Vikram Desai"*`;
      suggestions = [
        "Trace Vikram Desai",
        "Who is Rajan Mehta?",
        "Check threat radar forecasts"
      ];
    }

    return { text: responseText, suggestions, citations, action };
  }

  simulateBriefGeneration(targetName) {
    this.addBubble(`*System compiler active. Assembling structured dossier for ${targetName}...*`, 'agent');
    
    // show a temporary status loader in chat
    setTimeout(() => {
      this.addBubble(`**Dossier Compiling Status:**
      - Metadata Verification: Complete
      - Graph Adjacency Export: Complete
      - Financial Ledger Integration: Complete
      - Security classification stamp applied: **SECRET // NOFORN**`, 'agent');
    }, 1000);

    setTimeout(() => {
      this.addBubble(`**Assembly Complete.** Brief file for **${targetName}** generated successfully in compliance with DPDP Act 2023.`, 'agent', 'YAMA Brief Service', {
        label: 'Download Intelligence Dossier (PDF)',
        callback: () => {
          // Trigger a dummy file download
          const blob = new Blob([`YAMA-NET classified brief for ${targetName}. Status: Wanted. Classification: SECRET.`], {type: "text/plain"});
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `YAMA_Brief_${targetName.replace(/\s+/g, '_')}.pdf`;
          link.click();
        }
      });
    }, 2500);
  }

  updateSuggestions(chipsList) {
    if (!this.suggestionsContainer) return;
    
    // Clear list
    this.suggestionsContainer.innerHTML = '';
    
    // Default fallback if list empty
    const chips = chipsList || [
      "Who is Vikram Desai?",
      "Locate Rajan Mehta on grid",
      "Explain the Meth supply chain"
    ];

    chips.forEach(text => {
      const chip = document.createElement('div');
      chip.className = 'suggestion-chip';
      chip.textContent = text;
      this.suggestionsContainer.appendChild(chip);
    });
  }
}
