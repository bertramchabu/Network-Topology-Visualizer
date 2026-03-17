const deviceIcons = {
  router:   { shape: 'circle', color: '#1f6feb', icon: 'R', size: 24 },
  switch:   { shape: 'rect',   color: '#388bfd', icon: 'SW', size: 22 },
  pc:       { shape: 'rect',   color: '#3fb950', icon: 'PC', size: 20 },
  server:   { shape: 'rect',   color: '#8957e5', icon: 'SRV', size: 20 },
  firewall: { shape: 'diamond',color: '#f85149', icon: 'FW', size: 22 },
};

let devices = [];
let links = [];
let selectedDevice = null;
let deviceCounter = {};
let dragging = null;
let dragOffset = { x: 0, y: 0 };

const svg = document.getElementById('canvas');
const nodesG = document.getElementById('nodes');
const linksG = document.getElementById('links');

function generateId() {
  return 'dev_' + Math.random().toString(36).substr(2, 9);
}

function addDevice(type) {
  const cfg = deviceIcons[type];
  deviceCounter[type] = (deviceCounter[type] || 0) + 1;
  const name = `${type.charAt(0).toUpperCase() + type.slice(1)}-${deviceCounter[type]}`;
  const device = {
    id: generateId(),
    type,
    name,
    ip: '',
    x: 100 + Math.random() * 500,
    y: 80 + Math.random() * 400,
  };
  devices.push(device);
  renderAll();
}

function renderAll() {
  renderLinks();
  renderNodes();
  updateSidebar();
  updateSelects();
}

function renderNodes() {
  nodesG.innerHTML = '';
  devices.forEach(dev => {
    const cfg = deviceIcons[dev.type];
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'node');
    g.setAttribute('transform', `translate(${dev.x},${dev.y})`);
    g.dataset.id = dev.id;

    let shape;
    if (cfg.shape === 'circle') {
      shape = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      shape.setAttribute('r', cfg.size);
      shape.setAttribute('fill', cfg.color);
      shape.setAttribute('stroke', selectedDevice === dev.id ? '#fff' : cfg.color);
      shape.setAttribute('stroke-width', selectedDevice === dev.id ? 2 : 0);
    } else if (cfg.shape === 'diamond') {
      shape = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      const s = cfg.size;
      shape.setAttribute('points', `0,${-s} ${s},0 0,${s} ${-s},0`);
      shape.setAttribute('fill', cfg.color);
      shape.setAttribute('stroke', selectedDevice === dev.id ? '#fff' : cfg.color);
      shape.setAttribute('stroke-width', selectedDevice === dev.id ? 2 : 0);
    } else {
      shape = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      shape.setAttribute('x', -cfg.size);
      shape.setAttribute('y', -cfg.size);
      shape.setAttribute('width', cfg.size * 2);
      shape.setAttribute('height', cfg.size * 2);
      shape.setAttribute('rx', 4);
      shape.setAttribute('fill', cfg.color);
      shape.setAttribute('stroke', selectedDevice === dev.id ? '#fff' : cfg.color);
      shape.setAttribute('stroke-width', selectedDevice === dev.id ? 2 : 0);
    }
    g.appendChild(shape);

    const iconText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    iconText.setAttribute('text-anchor', 'middle');
    iconText.setAttribute('dominant-baseline', 'middle');
    iconText.setAttribute('fill', 'white');
    iconText.setAttribute('font-size', '10');
    iconText.setAttribute('font-weight', 'bold');
    iconText.textContent = cfg.icon;
    g.appendChild(iconText);

    const nameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    nameText.setAttribute('text-anchor', 'middle');
    nameText.setAttribute('y', cfg.size + 14);
    nameText.setAttribute('fill', '#c9d1d9');
    nameText.setAttribute('font-size', '11');
    nameText.textContent = dev.name;
    g.appendChild(nameText);

    if (dev.ip) {
      const ipText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      ipText.setAttribute('text-anchor', 'middle');
      ipText.setAttribute('y', cfg.size + 26);
      ipText.setAttribute('fill', '#8b949e');
      ipText.setAttribute('font-size', '9');
      ipText.textContent = dev.ip;
      g.appendChild(ipText);
    }

    g.addEventListener('mousedown', startDrag);
    g.addEventListener('click', e => { e.stopPropagation(); selectDevice(dev.id); });
    nodesG.appendChild(g);
  });
}

function renderLinks() {
  linksG.innerHTML = '';
  links.forEach(link => {
    const a = devices.find(d => d.id === link.a);
    const b = devices.find(d => d.id === link.b);
    if (!a || !b) return;

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'link');

    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', a.x); line.setAttribute('y1', a.y);
    line.setAttribute('x2', b.x); line.setAttribute('y2', b.y);
    g.appendChild(line);

    if (link.label) {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      txt.setAttribute('x', mx);
      txt.setAttribute('y', my - 5);
      txt.setAttribute('text-anchor', 'middle');
      txt.textContent = link.label;
      g.appendChild(txt);
    }
    linksG.appendChild(g);
  });
}

function selectDevice(id) {
  selectedDevice = id;
  const dev = devices.find(d => d.id === id);
  if (dev) {
    const info = document.getElementById('deviceInfo');
    info.innerHTML = `
      <strong>${dev.name}</strong><br/>
      Type: ${dev.type}<br/>
      IP: <input style="width:100%;background:#161b22;color:#c9d1d9;border:1px solid #30363d;border-radius:3px;padding:2px;" value="${dev.ip}" onchange="updateDeviceIP('${dev.id}', this.value)" placeholder="e.g. 192.168.1.1"/><br/>
      <button onclick="deleteDevice('${dev.id}')" style="margin-top:4px;background:#f85149;color:white;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;font-size:0.75rem;">Delete</button>
    `;
  }
  renderAll();
}

function updateDeviceIP(id, ip) {
  const dev = devices.find(d => d.id === id);
  if (dev) { dev.ip = ip; renderAll(); }
}

function deleteDevice(id) {
  devices = devices.filter(d => d.id !== id);
  links = links.filter(l => l.a !== id && l.b !== id);
  selectedDevice = null;
  document.getElementById('deviceInfo').textContent = 'Click a device';
  renderAll();
}

function connectDevices() {
  const aId = document.getElementById('devA').value;
  const bId = document.getElementById('devB').value;
  const label = document.getElementById('linkLabel').value.trim();
  if (!aId || !bId || aId === bId || aId === '-- Device A --' || bId === '-- Device B --') {
    alert('Select two different devices to connect.'); return;
  }
  const exists = links.find(l => (l.a === aId && l.b === bId) || (l.a === bId && l.b === aId));
  if (exists) { alert('These devices are already connected.'); return; }
  links.push({ a: aId, b: bId, label });
  document.getElementById('linkLabel').value = '';
  renderAll();
}

function updateSelects() {
  ['devA', 'devB'].forEach(id => {
    const sel = document.getElementById(id);
    const current = sel.value;
    sel.innerHTML = `<option>-- Device --</option>`;
    devices.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = d.name;
      if (d.id === current) opt.selected = true;
      sel.appendChild(opt);
    });
  });
}

function updateSidebar() {
  const list = document.getElementById('deviceList');
  list.innerHTML = '';
  devices.forEach(dev => {
    const div = document.createElement('div');
    div.className = 'device-list-item' + (selectedDevice === dev.id ? ' selected' : '');
    div.textContent = `${deviceIcons[dev.type].icon} ${dev.name}`;
    div.onclick = () => selectDevice(dev.id);
    list.appendChild(div);
  });
}

function clearTopology() {
  if (devices.length && !confirm('Clear all devices and links?')) return;
  devices = []; links = []; selectedDevice = null; deviceCounter = {};
  document.getElementById('deviceInfo').textContent = 'Click a device';
  renderAll();
}

function loadDemo() {
  clearTopology();
  deviceCounter = { router: 2, switch: 2, pc: 3, server: 1, firewall: 1 };
  devices = [
    { id: 'fw1',  type: 'firewall', name: 'Firewall-1', ip: '203.0.113.1', x: 400, y: 60 },
    { id: 'r1',   type: 'router',   name: 'Router-1',   ip: '10.0.0.1',    x: 400, y: 180 },
    { id: 'r2',   type: 'router',   name: 'Router-2',   ip: '10.0.0.2',    x: 400, y: 300 },
    { id: 'sw1',  type: 'switch',   name: 'Switch-1',   ip: '192.168.1.254', x: 220, y: 420 },
    { id: 'sw2',  type: 'switch',   name: 'Switch-2',   ip: '192.168.2.254', x: 580, y: 420 },
    { id: 'pc1',  type: 'pc',       name: 'PC-1',       ip: '192.168.1.10',  x: 100, y: 530 },
    { id: 'pc2',  type: 'pc',       name: 'PC-2',       ip: '192.168.1.20',  x: 220, y: 530 },
    { id: 'pc3',  type: 'pc',       name: 'PC-3',       ip: '192.168.2.10',  x: 500, y: 530 },
    { id: 'srv1', type: 'server',   name: 'Server-1',   ip: '192.168.2.100', x: 680, y: 530 },
  ];
  links = [
    { a: 'fw1', b: 'r1',  label: 'WAN' },
    { a: 'r1',  b: 'r2',  label: 'Gi0/0' },
    { a: 'r2',  b: 'sw1', label: 'Gi0/1' },
    { a: 'r2',  b: 'sw2', label: 'Gi0/2' },
    { a: 'sw1', b: 'pc1', label: 'Fa0/1' },
    { a: 'sw1', b: 'pc2', label: 'Fa0/2' },
    { a: 'sw2', b: 'pc3', label: 'Fa0/1' },
    { a: 'sw2', b: 'srv1',label: 'Fa0/2' },
  ];
  renderAll();
}

// Drag logic
function startDrag(e) {
  const g = e.currentTarget;
  dragging = g.dataset.id;
  const dev = devices.find(d => d.id === dragging);
  const rect = svg.getBoundingClientRect();
  const scaleX = svg.viewBox.baseVal.width ? svg.viewBox.baseVal.width / rect.width : 1;
  const scaleY = svg.viewBox.baseVal.height ? svg.viewBox.baseVal.height / rect.height : 1;
  dragOffset.x = e.clientX - rect.left - dev.x;
  dragOffset.y = e.clientY - rect.top - dev.y;
  e.preventDefault();
}

svg.addEventListener('mousemove', e => {
  if (!dragging) return;
  const rect = svg.getBoundingClientRect();
  const dev = devices.find(d => d.id === dragging);
  if (dev) {
    dev.x = e.clientX - rect.left - dragOffset.x;
    dev.y = e.clientY - rect.top - dragOffset.y;
    renderAll();
  }
});

svg.addEventListener('mouseup', () => { dragging = null; });
svg.addEventListener('click', () => { selectedDevice = null; document.getElementById('deviceInfo').textContent = 'Click a device'; renderNodes(); updateSidebar(); });

// Initial render
renderAll();
