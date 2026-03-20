const API_BASE = '/api';
let chart = null;
let selectedMachineId = null;

// Attendre que Chart.js soit chargé
async function waitForChart(maxAttempts = 150) {
    let attempts = 0;
    while (attempts < maxAttempts) {
        if (typeof Chart !== 'undefined') {
            console.log('✅ Chart.js est chargé après', attempts * 100, 'ms');
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
    }
    console.error('❌ Timeout: Chart.js n\'a pas pu être chargé après 15 secondes');
    // Même si Chart n'est pas chargé, on continue (retry dans updateChart)
    return false;
}

// Charger et afficher les machines
async function fetchMachines() {
    try {
        const res = await fetch(`${API_BASE}/machines`);
        if (!res.ok) throw new Error(`Erreur ${res.status}`);
        const machines = await res.json();
        
        const machinesList = document.getElementById('machinesList');
        machinesList.innerHTML = '';
        
        if (machines.length === 0) {
            machinesList.innerHTML = '<p style="text-align: center; color: #95a5a6; padding: 20px;">Aucune machine disponible</p>';
            return;
        }
        
        machines.forEach(machine => {
            const item = document.createElement('div');
            item.className = 'machine-item';
            if (machine.id === selectedMachineId) {
                item.classList.add('selected');
            }
            
            const statusClass = 'status-' + machine.status.toLowerCase();
            
            item.innerHTML = `
                <div class="machine-item-header">
                    <span class="machine-item-name">${machine.name}</span>
                    <span class="machine-item-status ${statusClass}">${machine.status}</span>
                </div>
                <div class="machine-item-type">Type: ${machine.type}</div>
                <div class="machine-item-location">📍 ${machine.location}</div>
            `;
            
            item.addEventListener('click', () => selectMachine(machine, item));
            machinesList.appendChild(item);
        });
    } catch (error) {
        console.error('Erreur lors du chargement des machines:', error);
        const machinesList = document.getElementById('machinesList');
        machinesList.innerHTML = '<p style="text-align: center; color: #e74c3c;">Erreur lors du chargement</p>';
    }
}

// Sélectionner une machine
function selectMachine(machine, element) {
    selectedMachineId = machine.id;
    
    // Mettre à jour l'affichage de la sélection
    document.querySelectorAll('.machine-item').forEach(item => {
        item.classList.remove('selected');
    });
    element.classList.add('selected');
    
    // Afficher les détails et contrôles
    displayMachineDetail(machine);
}

// Afficher les détails de la machine sélectionnée
function displayMachineDetail(machine) {
    document.getElementById('noSelection').style.display = 'none';
    document.getElementById('machineDetail').style.display = 'block';
    
    document.getElementById('detailId').textContent = machine.id;
    document.getElementById('detailName').textContent = machine.name;
    document.getElementById('detailType').textContent = machine.type;
    document.getElementById('detailLocation').textContent = machine.location;
    
    const statusBadge = document.getElementById('detailStatus');
    statusBadge.textContent = machine.status;
    statusBadge.className = 'value status-badge ' + machine.status.toLowerCase();
}

// Changer le statut d'une machine
async function updateMachineStatus(newStatus) {
    if (!selectedMachineId) return;
    
    try {
        const machines = await fetch(`${API_BASE}/machines`).then(r => r.json());
        const machine = machines.find(m => m.id === selectedMachineId);
        
        if (!machine) return;
        
        const updatedMachine = { ...machine, status: newStatus };
        
        const res = await fetch(`${API_BASE}/machines/${selectedMachineId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedMachine)
        });
        
        if (res.ok) {
            const result = await res.json();
            displayMachineDetail(result);
            fetchMachines();
            alert(`✅ Machine: ${result.name} - Statut: ${result.status}`);
        } else {
            alert('❌ Erreur lors de la mise à jour du statut');
        }
    } catch (error) {
        alert('❌ Erreur: ' + error.message);
    }
}

// Affichage des alertes avec meilleur style
async function fetchAlerts() {
    try {
        const machines = await (await fetch(`${API_BASE}/machines`)).json();
        if (machines.length === 0) {
            document.getElementById('alertList').innerHTML = '<li style="text-align: center; color: #7f8c8d;">Aucune alerte</li>';
            return;
        }
        
        const machineId = machines[0].id;
        const res = await fetch(`${API_BASE}/alerts/machine/${machineId}`);
        if (!res.ok) throw new Error(`Erreur ${res.status}`);
        
        const alerts = await res.json();
        const list = document.getElementById('alertList');
        list.innerHTML = '';
        
        if (alerts.length === 0) {
            const li = document.createElement('li');
            li.textContent = '✅ Aucune alerte - Tout fonctionne normalement';
            li.style.color = '#27ae60';
            list.appendChild(li);
            return;
        }
        
        alerts.slice(0, 10).forEach(a => {
            const li = document.createElement('li');
            const date = new Date(a.timestamp);
            const timeStr = date.toLocaleString('fr-FR');
            
            li.innerHTML = `
                <strong>${timeStr}</strong><br>
                Message: ${a.message}<br>
                Type: <strong>${a.type || 'UNKNOWN'}</strong>
            `;
            
            // Couleur selon le type
            if (a.type === 'CRITICAL') {
                li.classList.add('alert-critical');
            } else if (a.type === 'WARNING') {
                li.classList.add('alert-warning');
            } else {
                li.classList.add('alert-info');
            }
            list.appendChild(li);
        });
    } catch (error) {
        console.error('Erreur lors du chargement des alertes:', error);
        const list = document.getElementById('alertList');
        list.innerHTML = '<li style="text-align: center; color: #e74c3c;">Erreur lors du chargement des alertes</li>';
    }
}

// Graphique de statistiques
async function fetchStats() {
    try {
        const machines = await (await fetch(`${API_BASE}/machines`)).json();
        if (machines.length === 0) {
            console.log('Aucune machine disponible');
            return;
        }
        
        const machineId = machines[0].id;
        console.log('Récupération des statistiques pour la machine:', machineId);
        
        const res = await fetch(`${API_BASE}/productions/machine/${machineId}/last-week`);
        if (!res.ok) throw new Error(`Erreur ${res.status}`);
        
        const stats = await res.json();
        console.log('Stats reçues:', stats);
        console.log('dailyBreakdown:', stats.dailyBreakdown);
        
        if (stats.dailyBreakdown) {
            updateChart(stats.dailyBreakdown);
        } else {
            console.warn('Pas de dailyBreakdown dans les stats');
            updateChart({});
        }
    } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
    }
}

function updateChart(dailyData) {
    console.log('updateChart appelé avec:', dailyData);
    
    // Vérifier que Chart est disponible, sinon retry
    if (typeof Chart === 'undefined') {
        console.warn('⚠️ Chart n\'est pas encore disponible, nouvelle tentative dans 1000ms...');
        setTimeout(() => updateChart(dailyData), 1000);
        return;
    }
    
    console.log('✅ Chart est maintenant disponible, création du graphique...');
    
    const ctx = document.getElementById('productionChart').getContext('2d');
    
    // Transformer les clés pour être sûr qu'elles sont des chaînes valides
    const labels = Object.keys(dailyData).sort().map(key => {
        // Formater la date au format JJ/MM
        if (key && key.length >= 10) {
            const parts = key.split('-');
            if (parts.length === 3) {
                return `${parts[2]}/${parts[1]}`;
            }
        }
        return key;
    });
    
    const data = Object.keys(dailyData).sort().map(d => dailyData[d] || 0);
    
    console.log('Labels formatés:', labels);
    console.log('Data:', data);
    
    if (chart) {
        chart.destroy();
    }
    
    // Si pas de données, afficher un message
    if (labels.length === 0 || data.every(v => v === 0)) {
        console.warn('Aucune donnée à afficher');
    }
    
    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Quantité produite',
                data: data,
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                borderRadius: 5,
                hoverBackgroundColor: 'rgba(118, 75, 162, 0.8)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        font: { size: 14, weight: 'bold' },
                        color: '#333'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#666' },
                    grid: { color: '#eee' }
                },
                x: {
                    ticks: { color: '#666' },
                    grid: { color: '#eee' }
                }
            }
        }
    });
}

// Mise à jour du statut de simulation
let statusUpdateInterval = null;
let statsUpdateInterval = null;
let isSimulationRunning = false;

async function updateSimulationStatus() {
    try {
        const res = await fetch(`${API_BASE}/simulation/status`);
        if (!res.ok) return;
        
        const data = await res.json();
        if (data.success) {
            if (data.running) {
                document.getElementById('recordCount').textContent = data.recordCount || 0;
                isSimulationRunning = true;
            } else {
                // Simulation arrêtée
                isSimulationRunning = false;
                stopStatusUpdateInterval();
                resetSimulationUI();
            }
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
    }
}

function startStatusUpdateInterval() {
    if (statusUpdateInterval) clearInterval(statusUpdateInterval);
    if (statsUpdateInterval) clearInterval(statsUpdateInterval);
    
    updateSimulationStatus(); // Première mise à jour immédiate
    statusUpdateInterval = setInterval(updateSimulationStatus, 1000); // puis toutes les secondes
    
    // Mettre à jour les statistiques toutes les 2 secondes pendant la simulation
    fetchStats();
    statsUpdateInterval = setInterval(fetchStats, 2000);
}

function stopStatusUpdateInterval() {
    if (statusUpdateInterval) {
        clearInterval(statusUpdateInterval);
        statusUpdateInterval = null;
    }
    if (statsUpdateInterval) {
        clearInterval(statsUpdateInterval);
        statsUpdateInterval = null;
    }
}

function resetSimulationUI() {
    const btn = document.getElementById('startGlobalSim');
    btn.textContent = '▶️ Démarrer simulation GLOBALE';
    btn.disabled = false;
    document.getElementById('simulationStatus').style.display = 'none';
}

// Événements des boutons de contrôle global
document.getElementById('startGlobalSim').addEventListener('click', async () => {
    const btn = document.getElementById('startGlobalSim');
    const originalText = btn.textContent;
    
    // Changement IMMÉDIAT du bouton
    btn.textContent = '▶️ Simulation en cours';
    btn.disabled = true;
    document.getElementById('simulationStatus').style.display = 'flex';
    isSimulationRunning = true;
    
    try {
        console.log('Tentative de démarrage de la simulation...');
        const res = await fetch(`${API_BASE}/simulation/start`, { method: 'POST' });
        
        if (!res.ok) {
            throw new Error(`Erreur HTTP ${res.status}: ${res.statusText}`);
        }
        
        const data = await res.json();
        console.log('Réponse du serveur:', data);
        
        if (data.success) {
            console.log('✅ Simulation démarrée avec succès');
            startStatusUpdateInterval();
        } else {
            throw new Error(data.message || 'Erreur inconnue');
        }
    } catch (error) {
        console.error('Erreur lors du démarrage:', error);
        alert('❌ Erreur: ' + error.message);
        btn.textContent = originalText;
        btn.disabled = false;
        document.getElementById('simulationStatus').style.display = 'none';
        isSimulationRunning = false;
    }
});

document.getElementById('stopGlobalSim').addEventListener('click', async () => {
    const btn = document.getElementById('stopGlobalSim');
    const originalText = btn.textContent;
    btn.textContent = '⏳ Arrêt...';
    btn.disabled = true;
    
    try {
        console.log('Tentative d\'arrêt de la simulation...');
        const res = await fetch(`${API_BASE}/simulation/stop`, { method: 'POST' });
        
        if (!res.ok) {
            throw new Error(`Erreur HTTP ${res.status}: ${res.statusText}`);
        }
        
        const data = await res.json();
        console.log('Réponse du serveur:', data);
        
        if (data.success) {
            console.log('✅ Simulation arrêtée avec succès');
            isSimulationRunning = false;
            stopStatusUpdateInterval();
            resetSimulationUI();
            btn.textContent = originalText; // Restaurer le texte du bouton d'arrêt
            btn.disabled = false;
        } else {
            throw new Error(data.message || 'Erreur inconnue');
        }
    } catch (error) {
        console.error('Erreur lors de l\'arrêt:', error);
        alert('❌ Erreur: ' + error.message);
        btn.textContent = originalText;
        btn.disabled = false;
    }
});

document.getElementById('refreshBtn').addEventListener('click', () => {
    const btn = document.getElementById('refreshBtn');
    btn.textContent = '🔄 Actualisation...';
    btn.disabled = true;
    
    Promise.all([fetchMachines()]).then(() => {
        btn.textContent = '🔄 Actualiser';
        btn.disabled = false;
    });
});

// Gestion formulaire ajout machine
document.getElementById('toggleAddMachine').addEventListener('click', () => {
    const form = document.getElementById('addMachineForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
});

document.getElementById('cancelAddMachine').addEventListener('click', () => {
    document.getElementById('addMachineForm').style.display = 'none';
    document.getElementById('machineForm').reset();
});

document.getElementById('machineForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const machine = {
        name: document.getElementById('machName').value,
        type: document.getElementById('machType').value,
        location: document.getElementById('machLocation').value,
        status: document.getElementById('machStatus').value
    };
    
    try {
        const res = await fetch(`${API_BASE}/machines`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(machine)
        });
        
        if (res.ok) {
            alert('✅ Machine ajoutée avec succès !');
            document.getElementById('machineForm').reset();
            document.getElementById('addMachineForm').style.display = 'none';
            fetchMachines();
        } else {
            alert('❌ Erreur lors de l\'ajout de la machine');
        }
    } catch (error) {
        alert('❌ Erreur: ' + error.message);
    }
});

// Boutons de contrôle de machine
document.getElementById('activateBtn').addEventListener('click', () => {
    if (selectedMachineId) {
        updateMachineStatus('ACTIVE');
    }
});

document.getElementById('stopBtn').addEventListener('click', () => {
    if (selectedMachineId) {
        updateMachineStatus('STOPPED');
    }
});

document.getElementById('maintenanceBtn').addEventListener('click', () => {
    if (selectedMachineId) {
        updateMachineStatus('MAINTENANCE');
    }
});

document.getElementById('deleteBtn').addEventListener('click', async () => {
    if (!selectedMachineId) return;
    
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette machine ?')) return;
    
    try {
        const res = await fetch(`${API_BASE}/machines/${selectedMachineId}`, {
            method: 'DELETE'
        });
        
        if (res.ok) {
            alert('✅ Machine supprimée');
            selectedMachineId = null;
            document.getElementById('noSelection').style.display = 'block';
            document.getElementById('machineDetail').style.display = 'none';
            fetchMachines();
        } else {
            alert('❌ Erreur lors de la suppression');
        }
    } catch (error) {
        alert('❌ Erreur: ' + error.message);
    }
});

// Rafraîchissement périodique (toutes les 5 secondes)
setInterval(() => {
    fetchMachines();
}, 5000);

// Função para verificar e exibir o status de simulação
async function checkSimulationStatusOnLoad() {
    try {
        const res = await fetch(`${API_BASE}/simulation/status`);
        if (!res.ok) return;
        
        const data = await res.json();
        if (data.success && data.running) {
            const btn = document.getElementById('startGlobalSim');
            btn.textContent = 'Simulation Démarrée';
            btn.disabled = false;
            document.getElementById('simulationStatus').style.display = 'flex';
            document.getElementById('recordCount').textContent = data.recordCount || 0;
            isSimulationRunning = true;
            startStatusUpdateInterval();
        }
    } catch (error) {
        console.error('Erreur lors de la vérification du statut:', error);
    }
}

// Premier chargement au démarrage
console.log('🚀 Application démarrée - Chargement des données...');
fetchMachines();
checkSimulationStatusOnLoad();