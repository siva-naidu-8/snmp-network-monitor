// Device Management Logic
document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadDevices();

    const form = document.getElementById('addDeviceForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveDevice();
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

function showAlert(message, isError = false) {
    const alertBox = document.getElementById('alertBox');
    if (alertBox) {
        alertBox.className = isError ? 'alert alert-error' : 'alert alert-success';
        alertBox.innerText = message;
        alertBox.style.display = 'block';
        setTimeout(() => {
            alertBox.style.display = 'none';
        }, 5000);
    }
    if (typeof showToast === 'function') {
        showToast(message, isError ? 'error' : 'success');
    }
}

async function loadDevices() {
    try {
        const res = await fetch('/api/devices');
        if (!res.ok) return;
        const devices = await res.json();
        const tbody = document.getElementById('devicesTableBody');
        tbody.innerHTML = '';

        if (devices.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; color: var(--text-muted);">No devices added yet. Fill out the form above to add your first device.</td></tr>';
            return;
        }

        devices.forEach(dev => {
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
                    <td>${dev.snmpVersion}</td>
                    <td>${statusBadge}</td>
                    <td>${lastCheck}</td>
                    <td>
                        <div style="display: flex; gap: 0.5rem;">
                            <button class="btn btn-primary btn-sm" onclick="pollDevice(${dev.id})">🔄 Poll</button>
                            <button class="btn btn-danger btn-sm" onclick="deleteDevice(${dev.id})">🗑️ Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        console.error('Error loading devices:', err);
    }
}

async function saveDevice() {
    const deviceName = document.getElementById('deviceName').value.trim();
    const ipAddress = document.getElementById('ipAddress').value.trim();
    const port = parseInt(document.getElementById('port').value.trim());
    const community = document.getElementById('community').value.trim();
    const snmpVersion = document.getElementById('snmpVersion').value;

    if (!deviceName || !ipAddress || isNaN(port) || !community) {
        showAlert('Please fill in all required fields correctly.', true);
        return;
    }

    const payload = { deviceName, ipAddress, port, community, snmpVersion };
    const btn = document.getElementById('saveDeviceBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Saving...';

    try {
        const res = await fetch('/api/devices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (res.ok) {
            showAlert('Device registered successfully! Initial SNMP poll initiated.');
            document.getElementById('addDeviceForm').reset();
            document.getElementById('port').value = 1161;
            document.getElementById('community').value = 'public';
            loadDevices();
        } else {
            showAlert(data.error || 'Failed to save device.', true);
        }
    } catch (err) {
        showAlert('Network or server error while saving device.', true);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '➕ Register Device';
    }
}

async function pollDevice(id) {
    showAlert('Polling SNMP device...');
    try {
        const res = await fetch(`/api/devices/${id}/poll`, { method: 'POST' });
        const data = await res.json();
        if (res.ok && data.success) {
            showAlert('SNMP poll successful! Device status updated.');
        } else {
            showAlert(data.message || 'Device is unreachable. Check IP, SNMP community, port and SNMP agent.', true);
        }
        loadDevices();
    } catch (err) {
        showAlert('Failed to poll device.', true);
    }
}

async function deleteDevice(id) {
    if (!confirm('Are you sure you want to delete this device?')) return;
    try {
        const res = await fetch(`/api/devices/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showAlert('Device deleted successfully.');
            loadDevices();
        } else {
            showAlert('Failed to delete device.', true);
        }
    } catch (err) {
        showAlert('Error deleting device.', true);
    }
}
