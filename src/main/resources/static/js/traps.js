// SNMP Trap Viewer Logic
let allTraps = [];

document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadTraps();

    // Refresh trap logs every 10 seconds automatically
    setInterval(loadTraps, 10000);
});

function initClock() {
    const updateTime = () => {
        const now = new Date();
        document.getElementById('liveClock').innerText = now.toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

function showTrapAlert(msg, isError = false) {
    const box = document.getElementById('trapAlert');
    box.className = isError ? 'alert alert-error' : 'alert alert-success';
    box.innerText = msg;
    box.style.display = 'block';
    setTimeout(() => { box.style.display = 'none'; }, 4000);
}

async function loadTraps() {
    try {
        const res = await fetch('/api/traps');
        if (!res.ok) return;
        allTraps = await res.json();
        renderTraps(allTraps);
    } catch (err) {
        console.error('Error fetching trap logs:', err);
    }
}

function renderTraps(traps) {
    const tbody = document.getElementById('trapsTableBody');
    tbody.innerHTML = '';

    if (traps.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No SNMP traps received yet. (Listener running on UDP port 1162)</td></tr>';
        return;
    }

    const now = new Date().getTime();

    traps.forEach(trap => {
        const trapTime = new Date(trap.timestamp);
        const isRecent = (now - trapTime.getTime()) < (5 * 60 * 1000); // 5 minutes

        const rowStyle = isRecent ? 'background-color: rgba(245, 158, 11, 0.08); font-weight: 500;' : '';

        tbody.innerHTML += `
            <tr style="${rowStyle}">
                <td>#${trap.id}</td>
                <td>${trapTime.toLocaleString()} ${isRecent ? '<span class="badge" style="background-color: rgba(245,158,11,0.2); color: var(--accent-amber);">NEW</span>' : ''}</td>
                <td><code>${trap.sourceIp}</code></td>
                <td><code>${trap.trapOid}</code></td>
                <td style="word-break: break-all;">${escapeHtml(trap.message)}</td>
            </tr>
        `;
    });
}

function filterTraps() {
    const query = document.getElementById('trapSearchInput').value.toLowerCase().trim();
    if (!query) {
        renderTraps(allTraps);
        return;
    }

    const filtered = allTraps.filter(t => 
        t.sourceIp.toLowerCase().includes(query) ||
        t.trapOid.toLowerCase().includes(query) ||
        (t.message && t.message.toLowerCase().includes(query))
    );
    renderTraps(filtered);
}

async function clearTraps() {
    if (!confirm('Are you sure you want to clear all trap logs?')) return;
    try {
        const res = await fetch('/api/traps', { method: 'DELETE' });
        if (res.ok) {
            showTrapAlert('All SNMP trap logs cleared successfully.');
            loadTraps();
        } else {
            showTrapAlert('Failed to clear trap logs.', true);
        }
    } catch (err) {
        showTrapAlert('Error communicating with server.', true);
    }
}

function escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, "&amp;")
               .replace(/</g, "&lt;")
               .replace(/>/g, "&gt;")
               .replace(/"/g, "&quot;")
               .replace(/'/g, "&#039;");
}
