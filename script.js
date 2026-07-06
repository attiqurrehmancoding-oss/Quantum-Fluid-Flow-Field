const canvas = document.getElementById('flowCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight - 70;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Global Dynamic Engine State
let isEngineOn = true;
let showIndicators = true;
let settings = {
    density: 2.8,
    speed: 1.2,
    comp: 85,
    fixingFps: 60
};

// --- MULTI-SLIDER SYNCHRONIZATION & INTERACTION ---
const densityLeft = document.getElementById('grid-density-left');
const densityRight = document.getElementById('grid-density-right');
const warpLeft = document.getElementById('warp-speed-left');
const warpRight = document.getElementById('warp-speed-right');

function updateDensity(val) {
    settings.density = parseFloat(val);
    document.getElementById('density-val-left').innerText = settings.density.toFixed(2);
    document.getElementById('density-val-right').innerText = settings.density.toFixed(2);
    densityLeft.value = val;
    densityRight.value = val;
}

function updateWarp(val) {
    settings.speed = parseFloat(val);
    document.getElementById('warp-val-left').innerText = settings.speed.toFixed(1) + 'ms';
    document.getElementById('warp-val-right').innerText = settings.speed.toFixed(1) + 'ms';
    warpLeft.value = val;
    warpRight.value = val;
    
    // Dynamically change latency logic based on speed
    const baseLatency = (3.5 / settings.speed).toFixed(1);
    document.getElementById('latency-val').innerText = baseLatency + 'ms';
}

densityLeft.addEventListener('input', (e) => updateDensity(e.target.value));
densityRight.addEventListener('input', (e) => updateDensity(e.target.value));
warpLeft.addEventListener('input', (e) => updateWarp(e.target.value));
warpRight.addEventListener('input', (e) => updateWarp(e.target.value));

// Render controls
document.getElementById('render-comp').addEventListener('input', (e) => {
    settings.comp = e.target.value;
    document.getElementById('comp-val').innerText = settings.comp + '%';
    document.getElementById('comp-status').innerText = settings.comp > 50 ? 'Active' : 'Standby';
    
    const sigPercent = Math.floor(80 + (settings.comp * 0.18)) + '%';
    document.getElementById('sig-val-top').innerText = sigPercent;
    document.getElementById('sig-val-bottom').innerText = sigPercent;
});

document.getElementById('render-fixing').addEventListener('input', (e) => {
    settings.fixingFps = e.target.value;
    document.getElementById('fixing-val').innerText = settings.fixingFps + ' FPS';
    document.getElementById('fps-counter').innerText = settings.fixingFps + ' FPS';
});

// --- BUTTONS INTERACTIVE HANDLERS ---
// Header Navigation Buttons
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        document.getElementById('network-title').innerText = `QUANTUM ${this.dataset.target.toUpperCase()} NETWORK`;
        logTerminal(`SWITCHED OVERVIEW MODE TO: ${this.dataset.target.toUpperCase()}`);
    });
});

// Sidebar Tab Selection
document.querySelectorAll('.panel-tab, .panel-footer-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active-tab'));
        this.classList.add('active-tab');
        logTerminal(`ROUTING STREAM DIRECTORY // ${this.innerText.replace('>','').trim()}`);
    });
});

// Engine On/Off Toggle System
const btnOn = document.getElementById('btn-on');
const btnOff = document.getElementById('btn-off');

btnOn.addEventListener('click', () => {
    isEngineOn = true;
    btnOn.classList.add('active');
    btnOff.classList.remove('active');
    document.getElementById('lock-status').innerText = "LINKED";
    document.getElementById('lock-status').className = "green-text";
    logTerminal("QUANTUM LOGIC ENGINE STARTED... ONLINE");
});

btnOff.addEventListener('click', () => {
    isEngineOn = false;
    btnOff.classList.add('active');
    btnOn.classList.remove('active');
    document.getElementById('lock-status').innerText = "DISCONNECTED";
    document.getElementById('lock-status').className = "muted-text";
    logTerminal("WARNING: QUANTUM PROPULSION STOPPED... IDLE");
});

// Toggle Indicators Checkbox
document.getElementById('toggle-indicators').addEventListener('change', (e) => {
    showIndicators = e.target.checked;
    logTerminal(`VISUAL INDICATORS: ${showIndicators ? 'ENABLED' : 'DISABLED'}`);
});


// --- ANIMATION CORE LOGIC (FULLY DYNAMIC NOW) ---
class DataTrail {
    constructor(startX, startY, targetNode, colorStyle) {
        this.startX = startX;
        this.startY = startY;
        this.targetNode = targetNode;
        this.progress = Math.random(); 
        this.speed = 0.004 + Math.random() * 0.006;
        this.color = colorStyle;
        
        const ctrlXOffset = (targetNode.x - startX) * 0.5;
        this.cp1x = startX + ctrlXOffset;
        this.cp1y = startY - 150 * (Math.random() - 0.5);
        this.cp2x = targetNode.x - ctrlXOffset;
        this.cp2y = targetNode.y + 150 * (Math.random() - 0.5);
    }

    update() {
        if (!isEngineOn) return; // Freeze trails updating if engine is off
        this.progress += this.speed * settings.speed;
        if (this.progress > 1) {
            this.progress = 0;
            this.speed = 0.004 + Math.random() * 0.006;
        }
    }

    draw() {
        const t = this.progress;
        const mt = 1 - t;
        
        // Calculate Cubic Bezier path coordinates
        const x = mt*mt*mt*this.startX + 3*mt*mt*t*this.cp1x + 3*mt*t*t*this.cp2x + t*t*t*this.targetNode.x;
        const y = mt*mt*mt*this.startY + 3*mt*mt*t*this.cp1y + 3*mt*t*t*this.cp2y + t*t*t*this.targetNode.y;

        // Draw structural glowing path lines
        ctx.beginPath();
        ctx.moveTo(this.startX, this.startY);
        ctx.bezierCurveTo(this.cp1x, this.cp1y, this.cp2x, this.cp2y, this.targetNode.x, this.targetNode.y);
        ctx.strokeStyle = this.color === 'cyan' ? 'rgba(0, 240, 255, 0.04)' : 'rgba(189, 0, 255, 0.04)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (!showIndicators) return;

        // Glowing Signal Data Unit
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = this.color === 'cyan' ? '#00f0ff' : '#bd00ff';
        ctx.shadowBlur = 8;
        ctx.shadowColor = ctx.fillStyle;
        ctx.fill();
        ctx.shadowBlur = 0; 
    }
}

let nodes = [];
let trails = [];
let hubLeft, hubRight;

function initNetwork() {
    nodes = [];
    trails = [];
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Core central hubs anchors
    hubLeft = { x: centerX - 140, y: centerY + 20, size: 10, type: 'cyan', baseAngle: 0 };
    hubRight = { x: centerX + 140, y: centerY - 20, size: 10, type: 'purple', baseAngle: Math.PI };

    const subNodeCount = 140; 
    document.getElementById('node-count').innerText = "2,840";
    document.getElementById('trail-count').innerText = "14,310";

    for (let i = 0; i < subNodeCount; i++) {
        const isLeft = Math.random() > 0.45;
        const angle = Math.random() * Math.PI * 2;
        const radius = 50 + Math.random() * 240;
        
        // Save initial parameters for procedural organic wave motions
        let subNode = {
            baseX: isLeft ? hubLeft.x - Math.cos(angle) * radius : hubRight.x + Math.cos(angle) * radius,
            baseY: isLeft ? hubLeft.y + Math.sin(angle) * radius * 0.55 : hubRight.y + Math.sin(angle) * radius * 0.55,
            x: 0,
            y: 0,
            size: 3 + Math.random() * 4,
            type: isLeft ? (Math.random() > 0.25 ? 'cyan' : 'purple') : (Math.random() > 0.35 ? 'purple' : 'cyan'),
            waveOffset: Math.random() * 100,
            waveSpeed: 0.01 + Math.random() * 0.02
        };
        
        nodes.push(subNode);

        // Bind dynamic trail routing to subnode directly
        if (isLeft) {
            trails.push(new DataTrail(hubLeft.x, hubLeft.y, subNode, subNode.type));
        } else {
            trails.push(new DataTrail(hubRight.x, hubRight.y, subNode, subNode.type));
        }
    }
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(26, 47, 59, 0.15)';
    ctx.lineWidth = 0.5;
    const step = 45 / settings.density;
    
    for (let x = 0; x < canvas.width; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
}

// Global Animation Run State Loop
let timeTicker = 0;
function animate() {
    ctx.fillStyle = 'rgba(6, 11, 13, 0.09)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    drawGrid();

    if (isEngineOn) {
        timeTicker += 0.02 * settings.speed;
    }

    // Procedural Organic Nodes Floating Flow Update (Fixes freezing nodes)
    nodes.forEach(node => {
        if (isEngineOn) {
            node.x = node.baseX + Math.sin(timeTicker + node.waveOffset) * 12;
            node.y = node.baseY + Math.cos(timeTicker * 0.8 + node.waveOffset) * 8;
        }
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fillStyle = node.type === 'cyan' ? 'rgba(0, 240, 255, 0.8)' : 'rgba(189, 0, 255, 0.8)';
        ctx.fill();
    });

    // Render central Hubs with rotation orbits
    [hubLeft, hubRight].forEach(hub => {
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, hub.size, 0, Math.PI * 2);
        ctx.fillStyle = hub.type === 'cyan' ? '#00f0ff' : '#bd00ff';
        ctx.shadowBlur = 12;
        ctx.shadowColor = ctx.fillStyle;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });

    // Process & Render Lines and Traveling Signals
    trails.forEach(trail => {
        trail.update();
        trail.draw();
    });

    requestAnimationFrame(animate);
}

// Log message inside engine terminal helper
const terminalLogs = document.getElementById('terminal-logs');
function logTerminal(message) {
    const p = document.createElement('p');
    p.className = 'cyan-text';
    p.innerHTML = `&gt; ${message}`;
    terminalLogs.appendChild(p);
    if (terminalLogs.children.length > 14) {
        terminalLogs.removeChild(terminalLogs.children[0]);
    }
    terminalLogs.scrollTop = terminalLogs.scrollHeight;
}

// Automated log traffic simulation
const logTemplates = [
    "COUMYER NODE ADDRESS VERIFIED",
    "PIPELINE ROUTE PACKET DELIVERED",
    "ACTIVE NODE INVENTORY VALIDATED",
    "SYNC PIPELINE STATUS: SECURE",
    "MATRIX CORE STRUCTURE OPTIMIZED"
];
setInterval(() => {
    if(isEngineOn) {
        logTerminal(logTemplates[Math.floor(Math.random() * logTemplates.length)]);
    }
}, 3500);

// Smooth Dynamic Graph updates
const barChart = document.getElementById('bar-chart');
for (let i = 0; i < 24; i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = '50%';
    barChart.appendChild(bar);
}

setInterval(() => {
    if (isEngineOn) {
        Array.from(barChart.children).forEach(bar => {
            const dynamicHeight = Math.floor(Math.random() * 80) + 15;
            bar.style.height = dynamicHeight + '%';
        });
    }
}, 150);

// Initialize System Engine
initNetwork();
animate();