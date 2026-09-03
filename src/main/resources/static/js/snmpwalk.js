let walkDevicesList = [];
let lastWalkResults = [];

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadWalkDevices();

    document.getElementById('walkForm').addEventListener('submit', (e) => {
        e.preventDefault();
        executeWalk();
    });
});

function initClock() {
    const updateTime = () => {
        const liveClock = document.getElementById('liveClock');
        if (liveClock) liveClock.innerText = new Date().toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

async function loadWalkDevices() {
    try {
        const res = await fetch('/api/devices');
        if (!res.ok) return;
        walkDevicesList = await res.json();

        const select = document.getElementById('walkDeviceSelect');
        select.innerHTML = '<option value="">Select Registered Device or Custom IP...</option>';

        walkDevicesList.forEach(dev => {
            select.innerHTML += `<option value="${dev.id}">${dev.deviceName} (${dev.ipAddress}:${dev.port})</option>`;
        });
    } catch (err) {
        console.error('Error loading devices for walk:', err);
    }
}

function onWalkDeviceSelect() {
    const selectedId = document.getElementById('walkDeviceSelect').value;
    if (!selectedId) return;

    const dev = walkDevicesList.find(d => d.id == selectedId);
    if (dev) {
        document.getElementById('walkIp').value = dev.ipAddress;
        document.getElementById('walkPort').value = dev.port || 161;
        document.getElementById('walkCommunity').value = dev.community || 'public';
    }
}

function setPreset(oidStr) {
    document.getElementById('walkRootOid').value = oidStr;
}

async function executeWalk() {
    const ipAddress = document.getElementById('walkIp').value;
    const port = document.getElementById('walkPort').value;
    const community = document.getElementById('walkCommunity').value;
    const rootOid = document.getElementById('walkRootOid').value;

    const btn = document.getElementById('walkSubmitBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Walking Subtree...';

    const tbody = document.getElementById('walkTableBody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-cyan);"><span class="spinner"></span> Traversing MIB subtree OIDs...</td></tr>';

    try {
        const res = await fetch('/api/snmpwalk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ipAddress, port, community, rootOid })
        });

        const data = await res.json();
        lastWalkResults = data;

        renderWalkTable(data);
        if (data.length > 0) {
            showToast(`SNMP Walk complete! Discovered ${data.length} OID records.`, 'success');
        } else {
            showToast('SNMP Walk complete, but no OIDs were returned or agent is unreachable.', 'warning');
        }
    } catch (err) {
        console.error('SNMP Walk error:', err);
        showToast('Failed to execute SNMP Walk', 'error');
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--accent-red);">Error executing SNMP Walk request. Check IP/Community/Port.</td></tr>';
    } finally {
        btn.disabled = false;
        btn.innerHTML = '🔍 Execute SNMP Walk';
    }
}

function renderWalkTable(data) {
    const tbody = document.getElementById('walkTableBody');
    tbody.innerHTML = '';

    if (!data || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No OIDs returned from walk request.</td></tr>';
        return;
    }

    data.forEach((item, index) => {
        tbody.innerHTML += `
            <tr>
                <td>#${index + 1}</td>
                <td><code style="color: var(--accent-cyan); font-weight: 600;">${item.oid}</code></td>
                <td><span class="badge badge-online">${item.syntax || 'OCTET STRING'}</span></td>
                <td style="max-width: 400px; word-break: break-all;">${item.value}</td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="copyOid('${item.oid}')">📋 Copy OID</button>
                </td>
            </tr>
        `;
    });
}

function copyOid(oid) {
    navigator.clipboard.writeText(oid);
    showToast(`Copied OID ${oid} to clipboard!`, 'info');
}

function filterWalkTable() {
    const query = document.getElementById('walkSearch').value.toLowerCase();
    if (!lastWalkResults) return;

    const filtered = lastWalkResults.filter(item => 
        (item.oid && item.oid.toLowerCase().includes(query)) ||
        (item.value && item.value.toLowerCase().includes(query))
    );

    renderWalkTable(filtered);
}
