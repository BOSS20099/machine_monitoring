const API_BASE = '/api';
let updateInterval = null;
let productionData = [];
let machinesData = {};
let alertsData = [];
let previousAlertCount = 0;
let productionChart = null;
let distributionChart = null;
const chartDataPoints = 30;

// Variables pour optimiser les mises à jour DOM
let previousAlertsHash = '';
let previousProductionsHash = '';

// Initialiser le dashboard
async function initDashboard() {
    initChart();
    initDistributionChart();
    await fetchAllData();
    startAutoUpdate();
}

// Initialiser le graphique de distribution (pie chart)
function initDistributionChart() {
    const ctx = document.getElementById('distributionChart').getContext('2d');
    distributionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#667eea', '#764ba2', '#f093fb', '#4facfe',
                    '#43e97b', '#fa709a', '#30cfd0', '#ff6b6b'
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return context.label + ': ' + context.parsed + ' (' + percentage + '%)';
                        }
                    }
                }
            },
            animation: { duration: 0 }
        }
    });
}

// Initialiser le graphique en courbes (line chart)
function initChart() {
    const ctx = document.getElementById('productionChart').getContext('2d');
    productionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: []
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        padding: 15
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Quantité (unités)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Temps'
                    }
                }
            },
            animation: { duration: 0 }
        }
    });
}

// Démarrer la mise à jour automatique
function startAutoUpdate() {
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = setInterval(fetchAllData, 5000); // Mise à jour toutes les 5 secondes au lieu de 2
}

// Charger tous les données
async function fetchAllData() {
    try {
        const [productions, machines, alerts] = await Promise.all([
            fetch(`${API_BASE}/productions`).then(r => r.json()),
            fetch(`${API_BASE}/machines`).then(r => r.json()),
            fetch(`${API_BASE}/alerts`).then(r => r.json())
        ]);

        productionData = productions || [];
        machinesData = {};
        machines.forEach(m => { machinesData[m.id] = m; });
        
        const newAlerts = (alerts || []).filter((a, idx) => idx < (alerts.length - previousAlertCount));
        if (newAlerts.length > 0) {
            newAlerts.forEach(alert => {
                showNotification(
                    `⚠️ Alerte: ${machinesData[alert.machineId]?.name || 'Machine'} - ${alert.message}`,
                    'warning',
                    alert.type
                );
            });
        }
        
        alertsData = alerts || [];
        previousAlertCount = alertsData.length;

        updateStatistics();
        updateProductionsTable();
        updateMachinesGrid();
        updateAlertsDisplay();
        updateChart();
        updateDistributionChart();
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
    }
}

// Mettre à jour les statistiques
function updateStatistics() {
    const totalRecords = productionData.length;
    const totalQuantity = productionData.reduce((sum, p) => sum + (p.quantity || 0), 0);
    const avgDuration = totalRecords > 0 
        ? Math.round(productionData.reduce((sum, p) => sum + (p.durationMinutes || 0), 0) / totalRecords / 100 * 100) / 100
        : 0;
    
    const activeMachines = Object.values(machinesData).filter(m => m.status && m.status.toUpperCase() === 'ACTIVE').length;

    document.getElementById('totalRecords').textContent = totalRecords;
    document.getElementById('totalQuantity').textContent = totalQuantity;
    document.getElementById('avgDuration').textContent = avgDuration;
    document.getElementById('activeMachines').textContent = activeMachines;
}

// Mettre à jour le tableau des productions
function updateProductionsTable() {
    const machineFilter = document.getElementById('filterMachine').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;

    // Grouper les productions par machine
    let machineStats = {};
    
    productionData.forEach(p => {
        const machine = machinesData[p.machineId];
        if (!machine) return;
        
        const machineMatch = !machineFilter || machine.name.toLowerCase().includes(machineFilter);
        const statusMatch = !statusFilter || machine.status.toUpperCase() === statusFilter;
        
        if (!machineMatch || !statusMatch) return;
        
        if (!machineStats[p.machineId]) {
            machineStats[p.machineId] = {
                machine: machine,
                productions: [],
                totalQuantity: 0,
                totalDuration: 0,
                lastDate: null
            };
        }
        
        machineStats[p.machineId].productions.push(p);
        machineStats[p.machineId].totalQuantity += p.quantity;
        machineStats[p.machineId].totalDuration += p.durationMinutes;
        
        if (!machineStats[p.machineId].lastDate || new Date(p.date) > new Date(machineStats[p.machineId].lastDate)) {
            machineStats[p.machineId].lastDate = p.date;
        }
    });

    // Vérifier si les données ont changé avant de mettre à jour le DOM
    const filterKey = `${machineFilter}|${statusFilter}`;
    const filteredDataKey = `${filterKey}:${createDataHash(machineStats)}`;
    if (filteredDataKey === previousProductionsHash) {
        return; // Les données n'ont pas changé, ne rien faire
    }
    
    previousProductionsHash = filteredDataKey;

    const tbody = document.getElementById('productionsList');
    
    const machineEntries = Object.values(machineStats);
    
    if (machineEntries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 30px; color: #999;">Aucun enregistrement trouvé</td></tr>';
        return;
    }

    // Trier par dernière date
    machineEntries.sort((a, b) => new Date(b.lastDate || 0) - new Date(a.lastDate || 0));

    tbody.innerHTML = machineEntries.map(stats => {
        const avgDuration = (stats.totalDuration / stats.productions.length / 100).toFixed(2);
        const statusClass = stats.machine.status.toLowerCase();
        
        return `
            <tr class="production-row">
                <td><strong>${stats.machine.name}</strong></td>
                <td><span class="machine-box-status ${statusClass}">${stats.machine.status}</span></td>
                <td style="text-align: center; font-weight: bold;">${stats.productions.length}</td>
                <td style="text-align: center;"><span style="background: #e8f8f5; padding: 5px 10px; border-radius: 5px; font-weight: bold; color: #27ae60;">${stats.totalQuantity}</span></td>
                <td style="text-align: center;">${avgDuration}</td>
                <td>${stats.lastDate ? formatDate(stats.lastDate) : 'N/A'}</td>
                <td>
                    <button class="btn-detail" onclick="viewMachineDetails(${stats.machine.id})" title="Voir détails">📊 Détails</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Afficher les détails de production pour une machine
function viewMachineDetails(machineId) {
    const machine = machinesData[machineId];
    const machineProductions = productionData
        .filter(p => p.machineId === machineId)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    let detailsHTML = `
        <table style="width: 100%; border-collapse: collapse;">
            <thead>
                <tr style="background: #f8f9fa; border-bottom: 2px solid #667eea;">
                    <th style="padding: 12px; text-align: left;">Date</th>
                    <th style="padding: 12px; text-align: center;">Quantité</th>
                    <th style="padding: 12px; text-align: center;">Durée (min)</th>
                    <th style="padding: 12px; text-align: center;">Actions</th>
                </tr>
            </thead>
            <tbody>
                ${machineProductions.length === 0 ? 
                    `<tr><td colspan="4" style="padding: 20px; text-align: center; color: #999;">Aucun enregistrement</td></tr>` :
                    machineProductions.map(p => `
                        <tr style="border-bottom: 1px solid #eee; transition: background 0.2s ease;" onmouseover="this.style.background='#f8f9fa'" onmouseout="this.style.background='transparent'">
                            <td style="padding: 12px;">${formatDate(p.date)}</td>
                            <td style="padding: 12px; text-align: center;"><strong style="color: #27ae60;">${p.quantity}</strong></td>
                            <td style="padding: 12px; text-align: center;">${(p.durationMinutes / 100).toFixed(2)}</td>
                            <td style="padding: 12px; text-align: center;">
                                <button class="btn-delete-prod" onclick="deleteProduction(${p.id})" style="padding: 5px 10px; font-size: 0.85em;">🗑️</button>
                            </td>
                        </tr>
                    `).join('')
                }
            </tbody>
        </table>
    `;

    document.getElementById('modalTitle').textContent = `📊 Enregistrements de ${machine.name}`;
    document.getElementById('modalBody').innerHTML = detailsHTML;
    document.getElementById('detailsModal').style.display = 'flex';
}

// Fermer le modal des détails
function closeDetailsModal() {
    document.getElementById('detailsModal').style.display = 'none';
    document.getElementById('modalBody').innerHTML = '';
}

// Fermer le modal en cliquant en dehors
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('detailsModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeDetailsModal();
            }
        });
    }
});

// Mettre à jour la grille des machines
function updateMachinesGrid() {
    const machinesGrid = document.getElementById('machinesGrid');
    
    if (Object.keys(machinesData).length === 0) {
        machinesGrid.innerHTML = '<p style="text-align:center; padding: 20px;">Aucune machine disponible</p>';
        return;
    }

    const productionCount = {};
    productionData.forEach(p => {
        productionCount[p.machineId] = (productionCount[p.machineId] || 0) + 1;
    });

    machinesGrid.innerHTML = Object.values(machinesData).map(machine => `
        <div class="machine-box">
            <div class="machine-box-name">${machine.name}</div>
            <div class="machine-box-info">
                📍 ${machine.location}<br>
                🔧 ${machine.type}<br>
                📊 ${productionCount[machine.id] || 0} enregistrements
            </div>
            <span class="machine-box-status ${machine.status.toLowerCase()}">
                ${machine.status}
            </span>
        </div>
    `).join('');
}

// Supprimer un enregistrement de production
async function deleteProduction(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet enregistrement ?')) {
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/productions/${id}`, { method: 'DELETE' });
        if (res.ok) {
            console.log('✅ Enregistrement supprimé');
            fetchAllData();
        } else {
            alert('❌ Erreur lors de la suppression');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur: ' + error.message);
    }
}

// Effacer toutes les données de production
async function clearAllProductions() {
    if (!confirm('⚠️ Êtes-vous ABSOLUMENT sûr ? Cela supprimera TOUS les enregistrements de production ET réinitialisera les IDs à 1 !')) {
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/productions/reset/all`, { method: 'DELETE' });
        if (res.ok) {
            console.log('✅ Tous les enregistrements ont été supprimés et IDs réinitialisés');
            alert('✅ Données effacées et IDs réinitialisés à 1');
            fetchAllData();
        } else {
            alert('❌ Erreur lors de la suppression');
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('❌ Erreur: ' + error.message);
    }
}

// Utilitaires de formatage
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('fr-FR') + ' ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

// Fonction utilitaire pour créer un hash simple des données
function createDataHash(data) {
    try {
        return JSON.stringify(data).split('').reduce((hash, char) => {
            return ((hash << 5) - hash) + char.charCodeAt(0);
        }, 0).toString();
    } catch (e) {
        return '';
    }
}

// Afficher les alertes
function updateAlertsDisplay() {
    const alertsList = document.getElementById('alertsList');
    
    // Vérifier si les données ont changé avant de mettre à jour le DOM
    const currentHash = createDataHash(alertsData);
    if (currentHash === previousAlertsHash && alertsData.length === previousAlertCount) {
        return; // Les données n'ont pas changé, ne rien faire
    }
    
    previousAlertsHash = currentHash;
    previousAlertCount = alertsData.length;
    
    if (!alertsData || alertsData.length === 0) {
        alertsList.innerHTML = '<p style="text-align:center; padding: 20px; color: #999;">✅ Aucune alerte pour le moment</p>';
        return;
    }

    const sortedAlerts = [...alertsData].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    alertsList.innerHTML = sortedAlerts.map((alert, idx) => {
        let alertClass = 'warning';
        if (alert.type === 'LOW_PRODUCTION') alertClass = 'critical';
        else if (alert.type === 'EXCESSIVE_DURATION') alertClass = 'warning';
        else if (alert.type === 'SHORT_DURATION') alertClass = 'info';
        
        return `
            <div class="alert-item ${alertClass}">
                <div class="alert-content">
                    <span class="alert-type">${alert.type}</span>
                    <span class="alert-machine">${machinesData[alert.machineId]?.name || 'Machine'}</span>
                    <div class="alert-message">${alert.message}</div>
                    <div class="alert-time">${formatDate(alert.timestamp)}</div>
                </div>
                <button class="alert-delete" onclick="deleteAlert(${alert.id})">✕</button>
            </div>
        `;
    }).join('');
}

// Supprimer une alerte
async function deleteAlert(id) {
    try {
        const res = await fetch(`${API_BASE}/alerts/${id}`, { method: 'DELETE' });
        if (res.ok) {
            console.log('✅ Alerte supprimée');
            fetchAllData();
        } else {
            showNotification('Erreur lors de la suppression de l\'alerte', 'error');
        }
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('Erreur: ' + error.message, 'error');
    }
}

// Effacer toutes les alertes
async function clearAllAlerts() {
    if (!confirm('⚠️ Êtes-vous sûr de vouloir supprimer toutes les alertes ?')) {
        return;
    }

    try {
        const deletePromises = alertsData.map(alert => 
            fetch(`${API_BASE}/alerts/${alert.id}`, { method: 'DELETE' })
        );
        
        await Promise.all(deletePromises);
        showNotification('✅ Toutes les alertes ont été supprimées', 'success');
        fetchAllData();
    } catch (error) {
        console.error('Erreur:', error);
        showNotification('❌ Erreur: ' + error.message, 'error');
    }
}

// Mettre à jour le graphique de production
function updateChart() {
    if (!productionChart) return;

    const chartData = {};
    const timestamps = new Set();

    productionData.forEach(p => {
        const machineName = machinesData[p.machineId]?.name || `Machine ${p.machineId}`;
        if (!chartData[machineName]) {
            chartData[machineName] = {};
        }
        
        const dateTime = new Date(p.date).toLocaleTimeString('fr-FR', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit'
        });
        
        if (!chartData[machineName][dateTime]) {
            chartData[machineName][dateTime] = 0;
        }
        chartData[machineName][dateTime] += p.quantity || 0;
        timestamps.add(dateTime);
    });

    const sortedTimestamps = Array.from(timestamps).sort();
    const labels = sortedTimestamps.slice(-chartDataPoints);
    
    const colors = [
        '#667eea', '#764ba2', '#f093fb', '#4facfe',
        '#43e97b', '#fa709a', '#30cfd0', '#ff6b6b'
    ];
    
    const datasets = Object.entries(chartData).map((entry, idx) => {
        const machineName = entry[0];
        const data = entry[1];
        
        return {
            label: machineName,
            data: labels.map(label => data[label] || 0),
            borderColor: colors[idx % colors.length],
            backgroundColor: colors[idx % colors.length] + '20',
            tension: 0.6,  // Augmenté pour des courbes plus fluides et ondulantes
            fill: true,
            pointRadius: 4,
            pointBackgroundColor: colors[idx % colors.length],
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            borderWidth: 3,
            pointHoverRadius: 6,
            pointHoverBorderWidth: 3
        };
    });

    productionChart.data.labels = labels;
    productionChart.data.datasets = datasets;
    productionChart.update();
}

// Mettre à jour le pie chart de répartition
function updateDistributionChart() {
    if (!distributionChart) return;

    const machineProduction = {};
    
    productionData.forEach(p => {
        const machineName = machinesData[p.machineId]?.name || `Machine ${p.machineId}`;
        if (!machineProduction[machineName]) {
            machineProduction[machineName] = 0;
        }
        machineProduction[machineName] += p.quantity || 0;
    });

    const labels = Object.keys(machineProduction);
    const data = Object.values(machineProduction);

    distributionChart.data.labels = labels;
    distributionChart.data.datasets[0].data = data;
    distributionChart.update();
}

// Système de notifications toast
function showNotification(message, type = 'info', title = '') {
    const container = document.getElementById('notificationsContainer');
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    else if (type === 'error') icon = '❌';
    else if (type === 'warning') icon = '⚠️';
    
    notification.innerHTML = `
        <span class="notification-icon">${icon}</span>
        <span class="notification-message">
            ${title ? `<strong>${title}</strong><br>` : ''}${message}
        </span>
        <button class="notification-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Event Listeners
document.getElementById('dashboardRefresh').addEventListener('click', () => {
    console.log('Actualisation manuelle');
    fetchAllData();
});

document.getElementById('dashboardClearData').addEventListener('click', clearAllProductions);
document.getElementById('filterMachine').addEventListener('input', updateProductionsTable);
document.getElementById('filterStatus').addEventListener('change', updateProductionsTable);
document.getElementById('clearAlertsBtn').addEventListener('click', clearAllAlerts);

// Démarrer le dashboard au chargement
window.addEventListener('DOMContentLoaded', initDashboard);

// Arrêter les mises à jour en cas de fermeture
window.addEventListener('beforeunload', () => {
    if (updateInterval) clearInterval(updateInterval);
});
