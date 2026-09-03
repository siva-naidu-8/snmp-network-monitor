// Live Monitoring Logic
let monCpuChartInstance = null;
let monMemoryChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadDeviceSelect();
});

function initClock() {
    const updateTime = () => {
        const now = new Date();
        document.getElementById('liveClock').innerText = now.toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

function showMonAlert(msg, isError = false) {
    const box = document.getElementById('monitoringAlert');
    box.className = isError ? 'alert alert-error' : 'alert alert-success';
    box.innerText = msg;
    box.style.display = 'block';
    setTimeout(() => { box.style.display = 'none'; }, 4000);
}

async function loadDeviceSelect() {
    try {
        const res = await fetch('/api/devices');
        if (!res.ok) return;
        const devices = await res.json();
        const select = document.getElementById('deviceSelect');
        select.innerHTML = '';

        if (devices.length === 0) {
            select.innerHTML = '<option value="">No devices registered</option>';
            return;
        }

        devices.forEach((dev, idx) => {
            select.innerHTML += `<option value="${dev.id}">${dev.deviceName} (${dev.ipAddress}:${dev.port})</option>`;
        });

        // Trigger load for first device
        onDeviceSelect();
    } catch (err) {
        console.error('Error loading devices:', err);
    }
}

async function onDeviceSelect() {
    const deviceId = document.getElementById('deviceSelect').value;
    if (!deviceId) return;

    await loadDeviceDetails(deviceId);
    await loadMonitoringCharts(deviceId);
    await loadPollHistory(deviceId);
}

async function loadDeviceDetails(deviceId) {
    try {
        const res = await fetch(`/api/polls/${deviceId}`);
        if (!res.ok) return;
        const polls = await res.json();

        let sysName = 'Not available for this device';
        let sysDescr = 'Not available for this device';
        let sysUptime = 'Not available for this device';
        let sysLocation = 'Not available for this device';

        // Find latest values per OID
        polls.forEach(p => {
            if (p.oid === '1.3.6.1.2.1.1.5.0' && p.value) sysName = p.value;
            if (p.oid === '1.3.6.1.2.1.1.1.0' && p.value) sysDescr = p.value;
            if (p.oid === '1.3.6.1.2.1.1.3.0' && p.value) sysUptime = p.value;
            if (p.oid === '1.3.6.1.2.1.1.6.0' && p.value) sysLocation = p.value;
        });

        document.getElementById('sysNameVal').innerText = sysName;
        document.getElementById('sysDescrVal').innerText = sysDescr;
        document.getElementById('sysUptimeVal').innerText = sysUptime;
        document.getElementById('sysLocationVal').innerText = sysLocation;

        // Fetch device status
        const devRes = await fetch('/api/devices');
        if (devRes.ok) {
            const list = await devRes.json();
            const dev = list.find(d => d.id == deviceId);
            if (dev) {
                const statusHtml = dev.status === 'ONLINE'
                    ? '<span class="badge badge-online">ONLINE</span>'
                    : '<span class="badge badge-offline">OFFLINE</span>';
                document.getElementById('deviceStatusVal').innerHTML = statusHtml;
            }
        }
    } catch (err) {
        console.error('Error fetching details:', err);
    }
}

async function loadMonitoringCharts(deviceId) {
    try {
        const cpuRes = await fetch(`/api/dashboard/cpu/${deviceId}`);
        const cpuData = cpuRes.ok ? await cpuRes.json() : [];

        const memRes = await fetch(`/api/dashboard/memory/${deviceId}`);
        const memData = memRes.ok ? await memRes.json() : [];

        renderMonCpuChart(cpuData);
        renderMonMemoryChart(memData);
    } catch (err) {
        console.error('Error loading monitoring charts:', err);
    }
}

function renderMonCpuChart(data) {
    const ctx = document.getElementById('monCpuChart').getContext('2d');
    if (monCpuChartInstance) monCpuChartInstance.destroy();

    const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString());
    const values = data.map(d => d.value !== null ? d.value : 0);

    monCpuChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'CPU Usage (%)',
                data: values,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.15)',
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' }, min: 0 }
            },
            plugins: { legend: { labels: { color: '#9ca3af' } } }
        }
    });
}

function renderMonMemoryChart(data) {
    const ctx = document.getElementById('monMemoryChart').getContext('2d');
    if (monMemoryChartInstance) monMemoryChartInstance.destroy();

    const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString());
    const values = data.map(d => d.value !== null ? d.value : 0);

    monMemoryChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Memory Usage (%)',
                data: values,
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.15)',
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' }, min: 0 }
            },
            plugins: { legend: { labels: { color: '#9ca3af' } } }
        }
    });
}

async function loadPollHistory(deviceId) {
    try {
        const res = await fetch(`/api/polls/${deviceId}`);
        if (!res.ok) return;
        const polls = await res.json();
        const tbody = document.getElementById('pollHistoryBody');
        tbody.innerHTML = '';

        if (polls.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">No poll results recorded for this device yet. Click "Poll Device Now" above.</td></tr>';
            return;
        }

        polls.slice(0, 20).forEach(p => {
            const timeStr = new Date(p.timestamp).toLocaleString();
            let desc = getOidDescription(p.oid);
            tbody.innerHTML += `
                <tr>
                    <td>${timeStr}</td>
                    <td><code>${p.oid}</code></td>
                    <td>${desc}</td>
                    <td><strong>${p.value}</strong></td>
                </tr>
            `;
        });
    } catch (err) {
        console.error('Error loading history:', err);
    }
}

function getOidDescription(oid) {
    switch (oid) {
        case '1.3.6.1.2.1.1.5.0': return 'System Name';
        case '1.3.6.1.2.1.1.1.0': return 'System Description';
        case '1.3.6.1.2.1.1.3.0': return 'System Uptime';
        case '1.3.6.1.2.1.1.6.0': return 'System Location';
        case '1.3.6.1.2.1.2.2.1.10.1': return 'Interface In Octets';
        case '1.3.6.1.2.1.2.2.1.16.1': return 'Interface Out Octets';
        case '1.3.6.1.2.1.25.3.3.1.2.1': return 'CPU Usage (%)';
        case '1.3.6.1.2.1.25.2.3.1.6.1': return 'Memory Usage (%)';
        default: return 'Custom OID';
    }
}

async function triggerManualPoll() {
    const deviceId = document.getElementById('deviceSelect').value;
    if (!deviceId) return;

    const btn = document.getElementById('pollNowBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Polling...';

    try {
        const res = await fetch(`/api/devices/${deviceId}/poll`, { method: 'POST' });
        const data = await res.json();
        if (res.ok && data.success) {
            showMonAlert('SNMP GET request executed successfully!');
            await onDeviceSelect();
        } else {
            showMonAlert(data.message || 'Device is unreachable. Check IP, SNMP community, port and SNMP agent.', true);
        }
    } catch (err) {
        showMonAlert('Failed to execute SNMP GET request.', true);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '🔄 Poll Device Now';
    }
}
