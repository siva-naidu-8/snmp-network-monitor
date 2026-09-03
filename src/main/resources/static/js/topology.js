// Interactive Network Topology Graph
let canvas, ctx;
let devices = [];
let nodes = [];
let packets = [];
let selectedNode = null;
let animationFrameId = null;

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    canvas = document.getElementById('topologyCanvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousemove', handleCanvasHover);

    loadTopology();
});

function initClock() {
    const updateTime = () => {
        const liveClock = document.getElementById('liveClock');
        if (liveClock) liveClock.innerText = new Date().toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    if (nodes.length > 0) {
        positionNodes();
    }
}

async function loadTopology() {
    try {
        const res = await fetch('/api/devices');
        if (!res.ok) return;
        devices = await res.json();
        setupNodes();
        startAnimation();
        showToast(`Loaded ${devices.length} network nodes in topology map`, 'info');
    } catch (err) {
        console.error('Error loading topology devices:', err);
        showToast('Failed to load topology devices', 'error');
    }
}

function setupNodes() {
    nodes = [];
    packets = [];

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Central Core Gateway Node
    const gatewayNode = {
        id: 'gateway',
        name: 'SNMP Central Core Gateway',
        ip: '192.168.1.1 (Gateway)',
        status: 'ONLINE',
        isGateway: true,
        x: centerX,
        y: centerY,
        radius: 28,
        color: '#3b82f6'
    };
    nodes.push(gatewayNode);

    // Position device nodes in a circle around gateway
    positionNodes();
}

function positionNodes() {
    if (nodes.length === 0) return;
    const gateway = nodes[0];
    gateway.x = canvas.width / 2;
    gateway.y = canvas.height / 2;

    const deviceCount = devices.length;
    const radius = Math.min(canvas.width, canvas.height) * 0.32;

    devices.forEach((dev, index) => {
        const angle = (index / deviceCount) * (2 * Math.PI) - (Math.PI / 2);
        const x = gateway.x + radius * Math.cos(angle);
        const y = gateway.y + radius * Math.sin(angle);

        let color = '#10b981'; // Online
        if (dev.status === 'OFFLINE') color = '#ef4444';
        if (dev.status === 'UNKNOWN') color = '#9ca3af';

        nodes.push({
            id: dev.id,
            deviceData: dev,
            name: dev.deviceName,
            ip: dev.ipAddress,
            port: dev.port,
            community: dev.community,
            status: dev.status,
            lastChecked: dev.lastChecked,
            isGateway: false,
            x: x,
            y: y,
            radius: 22,
            color: color
        });

        // Add periodic data packets flowing along link
        if (dev.status === 'ONLINE') {
            packets.push({
                fromX: gateway.x,
                fromY: gateway.y,
                toX: x,
                toY: y,
                progress: Math.random(),
                speed: 0.008 + Math.random() * 0.005
            });
        }
    });
}

function startAnimation() {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);

    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const gateway = nodes[0];
        if (!gateway) return;

        // Draw Links
        for (let i = 1; i < nodes.length; i++) {
            const node = nodes[i];
            ctx.beginPath();
            ctx.moveTo(gateway.x, gateway.y);
            ctx.lineTo(node.x, node.y);
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = node.status === 'ONLINE' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.3)';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Move & Draw Animated Data Packets
        packets.forEach(p => {
            p.progress += p.speed;
            if (p.progress > 1) p.progress = 0;

            const px = p.fromX + (p.toX - p.fromX) * p.progress;
            const py = p.fromY + (p.toY - p.fromY) * p.progress;

            ctx.beginPath();
            ctx.arc(px, py, 4, 0, 2 * Math.PI);
            ctx.fillStyle = '#06b6d4';
            ctx.shadowColor = '#06b6d4';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Draw Nodes
        nodes.forEach(node => {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.radius, 0, 2 * Math.PI);

            // Glow effect
            ctx.shadowColor = node.color;
            ctx.shadowBlur = node.id === (selectedNode ? selectedNode.id : null) ? 25 : 12;
            ctx.fillStyle = node.color;
            ctx.fill();
            ctx.shadowBlur = 0;

            // Border
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Label Icon / Text inside node
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.isGateway ? '🌐' : '🖥️', node.x, node.y);

            // Label Below Node
            ctx.font = '12px Inter, sans-serif';
            ctx.fillStyle = '#f9fafb';
            ctx.fillText(node.name, node.x, node.y + node.radius + 14);

            ctx.font = '10px monospace';
            ctx.fillStyle = '#9ca3af';
            ctx.fillText(node.ip, node.x, node.y + node.radius + 28);
        });

        animationFrameId = requestAnimationFrame(render);
    }

    render();
}

function handleCanvasClick(e) {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    let clicked = null;
    nodes.forEach(node => {
        const dist = Math.hypot(clickX - node.x, clickY - node.y);
        if (dist <= node.radius) {
            clicked = node;
        }
    });

    if (clicked && !clicked.isGateway) {
        selectedNode = clicked;
        openDrawer(clicked);
    } else {
        closeDrawer();
    }
}

function handleCanvasHover(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let hover = false;
    nodes.forEach(node => {
        const dist = Math.hypot(mouseX - node.x, mouseY - node.y);
        if (dist <= node.radius) hover = true;
    });

    canvas.style.cursor = hover ? 'pointer' : 'default';
}

function openDrawer(node) {
    const drawer = document.getElementById('deviceDrawer');
    document.getElementById('drawerName').innerText = node.name;
    document.getElementById('drawerIp').innerText = node.ip;
    document.getElementById('drawerPort').innerText = `${node.port || 161} / ${node.community || 'public'}`;

    const statusSpan = document.getElementById('drawerStatus');
    statusSpan.className = node.status === 'ONLINE' ? 'badge badge-online' : 'badge badge-offline';
    statusSpan.innerText = node.status;

    document.getElementById('drawerChecked').innerText = node.lastChecked ? new Date(node.lastChecked).toLocaleString() : 'Never';

    const pollBtn = document.getElementById('drawerPollBtn');
    pollBtn.onclick = () => pollNodeNow(node.id);

    drawer.style.display = 'block';
}

function closeDrawer() {
    selectedNode = null;
    const drawer = document.getElementById('deviceDrawer');
    if (drawer) drawer.style.display = 'none';
}

async function pollNodeNow(deviceId) {
    showToast('Polling network node...', 'info');
    try {
        const res = await fetch(`/api/devices/${deviceId}/poll`, { method: 'POST' });
        const data = await res.json();
        if (res.ok && data.success) {
            showToast(`Node updated! Status: ${data.device.status}`, 'success');
            loadTopology();
        } else {
            showToast(data.message || 'Poll failed', 'error');
        }
    } catch (err) {
        showToast('Error polling node', 'error');
    }
}

async function pollAllTopology() {
    showToast('Triggering poll for all topology nodes...', 'info');
    for (let i = 1; i < nodes.length; i++) {
        await pollNodeNow(nodes[i].id);
    }
}
