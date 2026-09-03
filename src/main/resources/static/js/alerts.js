document.addEventListener('DOMContentLoaded', () => {
    initClock();
    loadRules();
    loadAlertLogs();
    updateUnreadBadge();

    document.getElementById('alertRuleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveRule();
    });

    setInterval(() => {
        loadAlertLogs();
        updateUnreadBadge();
    }, 10000);
});

function initClock() {
    const updateTime = () => {
        const liveClock = document.getElementById('liveClock');
        if (liveClock) liveClock.innerText = new Date().toLocaleTimeString();
    };
    updateTime();
    setInterval(updateTime, 1000);
}

async function updateUnreadBadge() {
    try {
        const res = await fetch('/api/alerts/unread-count');
        if (!res.ok) return;
        const data = await res.json();
        const badge = document.getElementById('unreadBadge');
        if (badge) {
            badge.innerText = data.unread || 0;
            badge.style.display = data.unread > 0 ? 'inline-block' : 'none';
        }
    } catch (err) {
        console.error('Error fetching unread badge count:', err);
    }
}

async function loadRules() {
    try {
        const res = await fetch('/api/alerts/rules');
        if (!res.ok) return;
        const rules = await res.json();

        const tbody = document.getElementById('rulesTableBody');
        tbody.innerHTML = '';

        if (rules.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No rules configured yet.</td></tr>';
            return;
        }

        rules.forEach(rule => {
            const sevBadge = rule.severity === 'CRITICAL' 
                ? '<span class="badge badge-critical">CRITICAL 🚨</span>' 
                : '<span class="badge badge-warning">WARNING ⚠️</span>';

            tbody.innerHTML += `
                <tr>
                    <td><strong>${rule.ruleName}</strong></td>
                    <td><code>${rule.metric}</code></td>
                    <td>${rule.operator}</td>
                    <td>${rule.threshold}%</td>
                    <td>${sevBadge}</td>
                    <td><span class="badge badge-online">ACTIVE</span></td>
                    <td>
                        <button class="btn btn-danger btn-sm" onclick="deleteRule(${rule.id})">🗑️ Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        console.error('Error loading rules:', err);
    }
}

async function saveRule() {
    const ruleName = document.getElementById('ruleName').value;
    const metric = document.getElementById('ruleMetric').value;
    const operator = document.getElementById('ruleOperator').value;
    const threshold = parseFloat(document.getElementById('ruleThreshold').value);
    const severity = document.getElementById('ruleSeverity').value;

    try {
        const res = await fetch('/api/alerts/rules', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ruleName, metric, operator, threshold, severity, enabled: true })
        });

        if (res.ok) {
            showToast('Alert rule created successfully!', 'success');
            document.getElementById('alertRuleForm').reset();
            loadRules();
        } else {
            showToast('Failed to save rule', 'error');
        }
    } catch (err) {
        showToast('Error saving alert rule', 'error');
    }
}

async function deleteRule(id) {
    if (!confirm('Are you sure you want to delete this alert rule?')) return;
    try {
        const res = await fetch(`/api/alerts/rules/${id}`, { method: 'DELETE' });
        if (res.ok) {
            showToast('Rule deleted', 'info');
            loadRules();
        }
    } catch (err) {
        showToast('Error deleting rule', 'error');
    }
}

async function loadAlertLogs() {
    try {
        const res = await fetch('/api/alerts/logs');
        if (!res.ok) return;
        const logs = await res.json();

        const tbody = document.getElementById('alertLogsTableBody');
        tbody.innerHTML = '';

        if (logs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No triggered alert logs recorded.</td></tr>';
            return;
        }

        logs.forEach(log => {
            const sevBadge = log.severity === 'CRITICAL'
                ? '<span class="badge badge-critical">CRITICAL</span>'
                : '<span class="badge badge-warning">WARNING</span>';

            const ackBtn = log.acknowledged 
                ? '<span class="badge badge-online">Acknowledged</span>'
                : `<button class="btn btn-secondary btn-sm" onclick="acknowledgeAlert(${log.id})">✔ Acknowledge</button>`;

            const dt = new Date(log.timestamp).toLocaleString();

            tbody.innerHTML += `
                <tr style="${!log.acknowledged ? 'background-color: rgba(239, 68, 68, 0.05);' : ''}">
                    <td>${dt}</td>
                    <td>${sevBadge}</td>
                    <td><strong>${log.deviceName || 'System'}</strong></td>
                    <td><code>${log.ruleName}</code></td>
                    <td>${log.value}</td>
                    <td>${log.message}</td>
                    <td>${ackBtn}</td>
                </tr>
            `;
        });
    } catch (err) {
        console.error('Error loading alert logs:', err);
    }
}

async function acknowledgeAlert(id) {
    try {
        const res = await fetch(`/api/alerts/logs/${id}/acknowledge`, { method: 'POST' });
        if (res.ok) {
            showToast('Alert acknowledged', 'success');
            loadAlertLogs();
            updateUnreadBadge();
        }
    } catch (err) {
        showToast('Error acknowledging alert', 'error');
    }
}

async function clearAlertLogs() {
    if (!confirm('Clear all historical alert logs?')) return;
    try {
        const res = await fetch('/api/alerts/logs/clear', { method: 'POST' });
        if (res.ok) {
            showToast('Alert history cleared', 'info');
            loadAlertLogs();
            updateUnreadBadge();
        }
    } catch (err) {
        showToast('Error clearing logs', 'error');
    }
}
