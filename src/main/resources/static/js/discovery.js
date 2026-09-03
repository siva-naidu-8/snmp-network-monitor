// Auto-Discovery Logic
document.addEventListener('DOMContentLoaded', () => {
    initClock();

    const form = document.getElementById('discoveryForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await runDiscoveryScan();
    });
});

function initClock() {
    const updateTime = () => {
        const now = new Date();
        document.getElementById('liveClock').innerText = now.toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

function showDiscAlert(msg, isError = false) {
    const box = document.getElementById('discoveryAlert');
    box.className = isError ? 'alert alert-error' : 'alert alert-success';
    box.innerText = msg;
    box.style.display = 'block';
    setTimeout(() => { box.style.display = 'none'; }, 5000);
}

async function runDiscoveryScan() {
    const startIp = document.getElementById('startIp').value.trim();
    const endIp = document.getElementById('endIp').value.trim();
    const community = document.getElementById('discCommunity').value.trim();
    const port = document.getElementById('discPort').value.trim();

    if (!startIp || !endIp || !community || !port) {
        showDiscAlert('Please provide all scan parameters.', true);
        return;
    }

    const btn = document.getElementById('startScanBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Scanning IP Range...';

    const tbody = document.getElementById('discoveryTableBody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Scanning IP range using SNMP GET requests... Please wait.</td></tr>';

    try {
        const res = await fetch('/api/discovery', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ startIp, endIp, community, port })
        });

        if (!res.ok) {
            showDiscAlert('Error performing discovery scan.', true);
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-red);">Scan failed. Check IP format and parameters.</td></tr>';
            return;
        }

        const discoveredList = await res.json();
        tbody.innerHTML = '';

        if (discoveredList.length === 0) {
            showDiscAlert('No SNMP-enabled devices responded in the specified IP range.', true);
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No active SNMP devices responded. Ensure SNMP Agent/Simulator is active on port ' + port + '.</td></tr>';
            return;
        }

        showDiscAlert(`Discovery complete! Found ${discoveredList.length} active SNMP device(s).`);

        discoveredList.forEach(dev => {
            tbody.innerHTML += `
                <tr>
                    <td><code>${dev.ipAddress}</code></td>
                    <td><strong>${escapeHtml(dev.systemName)}</strong></td>
                    <td><span class="badge badge-online">ONLINE</span></td>
                    <td>${dev.responseTimeMs} ms</td>
                    <td>
                        <button class="btn btn-primary btn-sm" onclick="addDiscoveredDevice('${dev.ipAddress}', '${escapeJsString(dev.systemName)}', ${port}, '${escapeJsString(community)}')">
                            ➕ Add to Monitoring
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (err) {
        showDiscAlert('Server connection error during discovery scan.', true);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '🔍 Start Discovery Scan';
    }
}

async function addDiscoveredDevice(ip, name, port, community) {
    const payload = {
        deviceName: name || ("Discovered SNMP (" + ip + ")"),
        ipAddress: ip,
        port: parseInt(port),
        community: community,
        snmpVersion: 'v2c'
    };

    try {
        const res = await fetch('/api/devices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            showDiscAlert(`Device ${ip} added to Oracle Database for active monitoring!`);
        } else {
            const data = await res.json();
            showDiscAlert(data.error || 'Failed to add discovered device.', true);
        }
    } catch (err) {
        showDiscAlert('Error adding device to database.', true);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeJsString(str) {
    if (!str) return '';
    return str.replace(/'/g, "\\'").replace(/"/g, '\\"');
}
