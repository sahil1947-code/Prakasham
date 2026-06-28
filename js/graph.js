// YAMA-NET Crime Knowledge Graph D3.js force visualizer
import { stateManager } from './state.js';

export class GraphVisualizer {
  constructor(svgElementId, miniPanelId) {
    this.svgId = svgElementId;
    this.panelId = miniPanelId;
    this.svg = d3.select(`#${svgElementId}`);
    this.panel = document.getElementById(miniPanelId);
    
    this.width = 0;
    this.height = 0;
    this.simulation = null;
    this.g = null; // zoom container group
    
    this.colorScale = {
      PERSON: '#1E7BDB',
      ORGANIZATION: '#EF4444',
      LOCATION: '#00C2D4',
      ASSET: '#8B5CF6'
    };

    this.init();
  }

  init() {
    const parent = document.getElementById(this.svgId).parentElement;
    this.width = parent.clientWidth;
    this.height = parent.clientHeight;
    this.svg.attr('width', this.width).attr('height', this.height);
    
    // Clear svg content
    this.svg.selectAll('*').remove();

    // Add zoom container group
    this.g = this.svg.append('g').attr('class', 'zoom-container');

    // Setup zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.2, 4])
      .on('zoom', (event) => {
        this.g.attr('transform', event.transform);
      });
    this.svg.call(zoom);

    // Initial render
    this.render();

    // Bind state changes to redraw graph
    stateManager.on('entityChange', () => this.render());
    stateManager.on('relationshipChange', () => this.render());
  }

  // Traverses relationships based on current focus and hops depth
  getGraphData(focusId, maxHops = 2) {
    const visitedNodes = new Set();
    const links = [];
    
    const traverse = (currentId, currentHop) => {
      visitedNodes.add(currentId);
      if (currentHop >= maxHops) return;

      // Find all relationships involving currentId
      stateManager.relationships.forEach(rel => {
        if (rel.source === currentId) {
          links.push(rel);
          if (!visitedNodes.has(rel.target)) {
            traverse(rel.target, currentHop + 1);
          }
        } else if (rel.target === currentId) {
          links.push(rel);
          if (!visitedNodes.has(rel.source)) {
            traverse(rel.source, currentHop + 1);
          }
        }
      });
    };

    if (focusId) {
      traverse(focusId, 0);
    } else {
      // If no focus, display all active relationships
      stateManager.relationships.forEach(rel => links.push(rel));
      stateManager.entities.forEach(ent => {
        if (ent.is_active) visitedNodes.add(ent.id);
      });
    }

    // Assemble unique node list based on visited set
    const nodes = stateManager.entities
      .filter(ent => ent.is_active && visitedNodes.has(ent.id))
      .map(ent => ({
        id: ent.id,
        name: ent.canonical_name,
        type: ent.entity_type,
        risk: ent.risk_score,
        risk_level: ent.risk_level
      }));

    // Deduplicate links
    const uniqueLinks = Array.from(new Map(links.map(l => [l.id, l])).values())
      .filter(l => visitedNodes.has(l.source) && visitedNodes.has(l.target))
      .map(l => ({
        id: l.id,
        source: l.source,
        target: l.target,
        type: l.type,
        nature: l.properties.nature
      }));

    return { nodes, links: uniqueLinks };
  }

  render(focusId = null, hops = 2) {
    const { nodes, links } = this.getGraphData(focusId, hops);

    // Stop existing simulation
    if (this.simulation) this.simulation.stop();
    this.g.selectAll('*').remove();

    // Create marker definitions for edge arrows
    this.svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('xoverflow', 'visible')
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
      .attr('fill', 'rgba(255,255,255,0.15)')
      .style('stroke','none');

    // Create D3 forces
    this.simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id(d => d.id).distance(130))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(this.width / 2, this.height / 2))
      .force('collision', d3.forceCollide().radius(d => this.getNodeRadius(d.risk) + 15));

    // Draw Links
    const link = this.g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .enter().append('line')
      .attr('class', 'link-line')
      .attr('stroke', 'rgba(255,255,255,0.15)')
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    // Link Text Labels (hidden by default, visible on hover)
    const linkText = this.g.append('g')
      .attr('class', 'link-labels')
      .selectAll('text')
      .data(links)
      .enter().append('text')
      .text(d => d.type)
      .attr('font-size', '9px')
      .attr('fill', 'var(--text-secondary)')
      .attr('text-anchor', 'middle')
      .attr('dy', -4)
      .style('opacity', 0); // Hide initially

    // Draw Nodes
    const node = this.g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(nodes)
      .enter().append('g')
      .attr('class', 'node-group')
      .call(this.drag(this.simulation));

    // Circle representation
    node.append('circle')
      .attr('class', 'node-circle')
      .attr('r', d => this.getNodeRadius(d.risk))
      .attr('fill', d => this.colorScale[d.type] || '#fff')
      .attr('stroke', d => d.id === focusId ? '#fff' : 'none')
      .attr('stroke-width', 3)
      .style('box-shadow', '0 0 10px rgba(255,255,255,0.2)')
      .on('click', (event, d) => {
        event.stopPropagation();
        this.openMiniPanel(d.id);
      });

    // Node Text Label
    node.append('text')
      .attr('class', 'node-label')
      .attr('y', d => this.getNodeRadius(d.risk) + 12)
      .text(d => d.name)
      .attr('fill', 'var(--text-primary)')
      .attr('font-weight', 500);

    // Hover tooltip for relationship description
    node.on('mouseover', function(event, d) {
      // Highlight links connected to this node
      link.style('stroke', l => (l.source.id === d.id || l.target.id === d.id) ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)');
      linkText.style('opacity', l => (l.source.id === d.id || l.target.id === d.id) ? 1 : 0);
    }).on('mouseout', function() {
      link.style('stroke', 'rgba(255,255,255,0.15)');
      linkText.style('opacity', 0);
    });

    // Update coordinates on simulation tick
    this.simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y);

      linkText
        .attr('x', d => (d.source.x + d.target.x) / 2)
        .attr('y', d => (d.source.y + d.target.y) / 2);

      node
        .attr('transform', d => `translate(${d.x}, ${d.y})`);
    });
  }

  getNodeRadius(risk) {
    // scale radius from 12px (low risk) to 24px (critical risk)
    const base = 12;
    const added = (risk / 1000) * 12;
    return base + added;
  }

  drag(simulation) {
    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }
    
    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }
    
    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }
    
    return d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended);
  }

  openMiniPanel(entityId) {
    const entity = stateManager.entities.find(e => e.id === entityId);
    if (!entity || !this.panel) return;

    this.panel.style.display = 'block';
    this.panel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; border-bottom:1px solid var(--border-subtle); padding-bottom:8px;">
        <span style="font-size:10px; text-transform:uppercase; color:var(--accent-cyan); font-weight:700;">${entity.entity_type} Profile</span>
        <button id="close-mini-panel" style="background:none; border:none; color:var(--text-secondary); cursor:pointer; font-size:16px;">&times;</button>
      </div>
      <h3 style="font-family:'Outfit', sans-serif; font-size:15px; margin-bottom:8px;">${entity.canonical_name}</h3>
      <div style="margin-bottom:12px;">
        <span class="risk-badge ${entity.risk_level.toLowerCase()}">${entity.risk_level} (${entity.risk_score})</span>
      </div>
      <div style="font-size:11.5px; color:var(--text-secondary); margin-bottom:14px; line-height:1.4;">
        <p><strong>Region:</strong> ${entity.state_code}</p>
        <p style="margin-top:4px;"><strong>Status:</strong> ${entity.overview.currentStatus}</p>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <button class="btn-yama primary" id="mini-go-profile" style="width:100%;">View Full Dossier</button>
        <button class="btn-yama secondary" id="mini-set-focus" style="width:100%;">Set Focus Target</button>
      </div>
    `;

    // Handlers
    document.getElementById('close-mini-panel').addEventListener('click', () => {
      this.panel.style.display = 'none';
    });

    document.getElementById('mini-go-profile').addEventListener('click', () => {
      this.panel.style.display = 'none';
      const searchTrigger = document.querySelector('[data-view="entity"]');
      if (searchTrigger) searchTrigger.click();
      setTimeout(() => stateManager.emit('selectEntity', entityId), 50);
    });

    document.getElementById('mini-set-focus').addEventListener('click', () => {
      this.render(entityId);
      // Update the select dropdown in the graph view
      const dropdown = document.getElementById('graph-focus-select');
      if (dropdown) dropdown.value = entityId;
    });
  }

  resize() {
    const parent = document.getElementById(this.svgId).parentElement;
    this.width = parent.clientWidth;
    this.height = parent.clientHeight;
    this.svg.attr('width', this.width).attr('height', this.height);
    if (this.simulation) {
      this.simulation.force('center', d3.forceCenter(this.width / 2, this.height / 2));
      this.simulation.alpha(0.3).restart();
    }
  }
}
