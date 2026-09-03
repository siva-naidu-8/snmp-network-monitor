// Dashboard Logic
let statusChartInstance = null;
let cpuChartInstance = null;
let memoryChartInstance = null;
let trafficChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadDashboardStats();
    loadDashboardDevices();

    document.getElementById('dashboardDeviceSelect').addEventListener('change', (e) => {
        const deviceId = e.target.value;
        if (deviceId) {
            loadDevicePerformanceCharts(deviceId);
        } else {
            clearPerformanceCharts();
        }
    });

    // Auto refresh stats every 15s
    setInterval(loadDashboardStats, 15000);
});

function initClock() {
    const updateTime = () => {
        const now = new Date();
        document.getElementById('liveClock').innerText = now.toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

async function loadDashboardStats() {
    try {
        const res = await fetch('/api/dashboard/stats');
        if (!res.ok) return;
        const stats = await res.json();

        document.getElementById('statTotalDevices').innerText = stats.totalDevices;
        document.getElementById('statOnlineDevices').innerText = stats.onlineDevices;
        document.getElementById('statOfflineDevices').innerText = stats.offlineDevices;
        document.getElementById('statTotalPolls').innerText = stats.totalPolls;
        document.getElementById('statTotalTraps').innerText = stats.totalTraps;

        if (stats.lastPollTime && stats.lastPollTime !== 'N/A') {
            const dt = new Date(stats.lastPollTime);
            document.getElementById('statLastPollTime').innerText = dt.toLocaleTimeString();
        } else {
            document.getElementById('statLastPollTime').innerText = 'N/A';
        }

        renderStatusChart(stats.onlineDevices, stats.offlineDevices);

    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
    }
}

async function loadDashboardDevices() {
    try {
        const res = await fetch('/api/devices');
        if (!res.ok) return;
        const devices = await res.json();

        const select = document.getElementById('dashboardDeviceSelect');
        const tbody = document.getElementById('dashboardDevicesTableBody');

        select.innerHTML = '<option value="">Select Device...</option>';
        tbody.innerHTML = '';

        if (devices.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No devices registered yet. Go to Device Management to add one.</td></tr>';
            return;
        }

        devices.forEach((dev, index) => {
            // Select first device by default
            if (index === 0) {
                select.innerHTML += `<option value="${dev.id}" selected>${dev.deviceName} (${dev.ipAddress}:${dev.port})</option>`;
                loadDevicePerformanceCharts(dev.id);
            } else {
                select.innerHTML += `<option value="${dev.id}">${dev.deviceName} (${dev.ipAddress}:${dev.port})</option>`;
            }

            const statusBadge = dev.status === 'ONLINE' 
                ? '<span class="badge badge-online">ONLINE</span>' 
                : '<span class="badge badge-offline">OFFLINE</span>';

            const lastCheck = dev.lastChecked ? new Date(dev.lastChecked).toLocaleString() : 'Never';

            tbody.innerHTML += `
                <tr>
                    <td>#${dev.id}</td>
                    <td><strong>${dev.deviceName}</strong></td>
                    <td><code>${dev.ipAddress}</code></td>
                    <td>${dev.port}</td>
                    <td>${dev.community}</td>
                    <td>${statusBadge}</td>
                    <td>${lastCheck}</td>
                </tr>
            `;
        });

    } catch (err) {
        console.error('Error fetching devices:', err);
    }
}

function renderStatusChart(online, offline) {
    const ctx = document.getElementById('statusChart').getContext('2d');
    if (statusChartInstance) {
        statusChartInstance.destroy();
    }
    statusChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Online Devices', 'Offline Devices'],
            datasets: [{
                data: [online, offline],
                backgroundColor: ['#10b981', '#ef4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#9ca3af' } }
            }
        }
    });
}

async function loadDevicePerformanceCharts(deviceId) {
    try {
        // CPU Data
        const cpuRes = await fetch(`/api/dashboard/cpu/${deviceId}`);
        const cpuData = cpuRes.ok ? await cpuRes.json() : [];

        // Memory Data
        const memRes = await fetch(`/api/dashboard/memory/${deviceId}`);
        const memData = memRes.ok ? await memRes.json() : [];

        // Traffic Data
        const trafRes = await fetch(`/api/dashboard/traffic/${deviceId}`);
        const trafData = trafRes.ok ? await trafRes.json() : { incoming: [], outgoing: [] };

        renderCpuChart(cpuData);
        renderMemoryChart(memData);
        renderTrafficChart(trafData);

    } catch (err) {
        console.error('Error loading performance charts:', err);
    }
}

function renderCpuChart(data) {
    const ctx = document.getElementById('cpuChart').getContext('2d');
    if (cpuChartInstance) cpuChartInstance.destroy();

    const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString());
    const values = data.map(d => d.value !== null ? d.value : 0);

    cpuChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'CPU Usage (%)',
                data: values,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.3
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

function renderMemoryChart(data) {
    const ctx = document.getElementById('memoryChart').getContext('2d');
    if (memoryChartInstance) memoryChartInstance.destroy();

    const labels = data.map(d => new Date(d.timestamp).toLocaleTimeString());
    const values = data.map(d => d.value !== null ? d.value : 0);

    memoryChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Memory Usage (%)',
                data: values,
                borderColor: '#06b6d4',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                fill: true,
                tension: 0.3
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

function renderTrafficChart(trafficData) {
    const ctx = document.getElementById('trafficChart').getContext('2d');
    if (trafficChartInstance) trafficChartInstance.destroy();

    const inList = trafficData.incoming || [];
    const outList = trafficData.outgoing || [];

    const labels = inList.map(d => new Date(d.timestamp).toLocaleTimeString());
    const inValues = inList.map(d => d.value !== null ? d.value : 0);
    const outValues = outList.map(d => d.value !== null ? d.value : 0);

    trafficChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Incoming (Octets)',
                    data: inValues,
                    backgroundColor: '#10b981'
                },
                {
                    label: 'Outgoing (Octets)',
                    data: outValues,
                    backgroundColor: '#f59e0b'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } },
                y: { ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255,255,255,0.05)' } }
            },
            plugins: { legend: { labels: { color: '#9ca3af' } } }
        }
    });
}

function clearPerformanceCharts() {
    if (cpuChartInstance) cpuChartInstance.destroy();
    if (memoryChartInstance) memoryChartInstance.destroy();
    if (trafficChartInstance) trafficChartInstance.destroy();
}
