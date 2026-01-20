/**
 * Cactus Monitor - Dashboard JavaScript
 * Gestion temps réel avec WebSocket et horodatage précis
 */

// ============================================
// CONFIGURATION
// ============================================

const CHART_MAX_POINTS = 500;  // Points affichés sur graphique
const UPDATE_INTERVAL = 100;    // ms entre updates graphique

// ============================================
// CONNEXION WEBSOCKET
// ============================================

const socket = io();

socket.on('connect', () => {
    console.log('✅ WebSocket connecté');
    updateStatus(true);
    requestInitialData();
});

socket.on('disconnect', () => {
    console.log('❌ WebSocket déconnecté');
    updateStatus(false);
});

socket.on('connected', (data) => {
    console.log('🌵 Serveur:', data.message);
    addLog('info', 'Connecté au serveur', data.timestamp);
});

// ============================================
// GESTION STATUS
// ============================================

function updateStatus(connected) {
    const badge = document.getElementById('status-badge');
    if (connected) {
        badge.innerHTML = '<i class="fas fa-circle text-success pulse"></i> Connecté';
        badge.classList.remove('bg-light');
        badge.classList.add('bg-success', 'text-white');
    } else {
        badge.innerHTML = '<i class="fas fa-circle text-danger"></i> Déconnecté';
        badge.classList.remove('bg-success', 'text-white');
        badge.classList.add('bg-light', 'text-dark');
    }
}

// ============================================
// FORMATAGE TIMESTAMPS
// ============================================

function formatTimestamp(timestamp) {
    /**
     * Formate timestamp en heure lisible
     * Accepte: ISO string, timestamp ms, ou Date
     */
    let date;
    
    if (typeof timestamp === 'string') {
        date = new Date(timestamp);
    } else if (typeof timestamp === 'number') {
        date = new Date(timestamp);
    } else {
        date = timestamp;
    }
    
    return date.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        fractionalSecondDigits: 3  // Affiche millisecondes
    });
}

function formatFullTimestamp(timestamp) {
    /**
     * Formate timestamp complet avec date
     */
    let date;
    
    if (typeof timestamp === 'string') {
        date = new Date(timestamp);
    } else if (typeof timestamp === 'number') {
        date = new Date(timestamp);
    } else {
        date = timestamp;
    }
    
    return date.toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        fractionalSecondDigits: 3
    });
}

// ============================================
// GESTION GRAPHIQUE PLOTLY
// ============================================

let chartData = {
    timestamps: [],
    voltages: [],
    baseline: []
};

function initChart() {
    const layout = {
        title: '',
        xaxis: {
            title: 'Temps',
            type: 'date',
            tickformat: '%H:%M:%S'
        },
        yaxis: {
            title: 'Voltage (V)',
            range: [0, 5]
        },
        showlegend: true,
        legend: {
            x: 0,
            y: 1
        },
        margin: { t: 10, r: 30, b: 50, l: 60 }
    };
    
    const config = {
        responsive: true,
        displayModeBar: true,
        modeBarButtonsToRemove: ['lasso2d', 'select2d']
    };
    
    const trace1 = {
        x: [],
        y: [],
        type: 'scatter',
        mode: 'lines',
        name: 'Signal',
        line: { color: '#2ECC71', width: 2 }
    };
    
    const trace2 = {
        x: [],
        y: [],
        type: 'scatter',
        mode: 'lines',
        name: 'Baseline',
        line: { color: '#E74C3C', width: 1, dash: 'dash' }
    };
    
    Plotly.newPlot('signal-chart', [trace1, trace2], layout, config);
}

function updateChart(data) {
    /**
     * Update graphique avec nouvelles données
     * data: array de points avec voltage, baseline, timestamp_iso
     */
    if (!data || data.length === 0) return;
    
    data.forEach(point => {
        const timestamp = new Date(point.timestamp_iso);
        
        chartData.timestamps.push(timestamp);
        chartData.voltages.push(point.voltage || point.filtered);
        chartData.baseline.push(point.baseline);
        
        // Limite nombre de points
        if (chartData.timestamps.length > CHART_MAX_POINTS) {
            chartData.timestamps.shift();
            chartData.voltages.shift();
            chartData.baseline.shift();
        }
    });
    
    // Update Plotly
    Plotly.update('signal-chart', {
        x: [chartData.timestamps, chartData.timestamps],
        y: [chartData.voltages, chartData.baseline]
    }, {}, [0, 1]);
    
    // Update stats
    if (data.length > 0) {
        const lastPoint = data[data.length - 1];
        updateStats(lastPoint);
    }
}

// ============================================
// STATS EN TEMPS RÉEL
// ============================================

function updateStats(point) {
    /**
     * Met à jour les cartes statistiques
     */
    // Voltage actuel
    document.getElementById('current-voltage').textContent = 
        (point.voltage || point.filtered).toFixed(4) + ' V';
    document.getElementById('voltage-time').textContent = 
        formatTimestamp(point.timestamp_iso);
    
    // Baseline
    document.getElementById('baseline-value').textContent = 
        point.baseline.toFixed(4) + ' V';
}

// ============================================
// ÉVÉNEMENTS
// ============================================

let eventsCount = 0;
let lastEvent = null;

function addEvent(event) {
    /**
     * Ajoute événement à la table
     * event: object avec event_type, signal_type, amplitude, duration, timestamps
     */
    eventsCount++;
    lastEvent = event;
    
    // Update compteur
    document.getElementById('events-count').textContent = eventsCount;
    
    // Update dernier événement
    const eventType = event.signal_type || event.event_type;
    document.getElementById('last-event-type').textContent = eventType;
    document.getElementById('last-event-time').textContent = 
        formatTimestamp(event.timestamp_iso);
    
    // Ajoute à la table (si événement "end")
    if (event.event_type === 'end') {
        const table = document.getElementById('events-table');
        
        // Retire message "en attente" si présent
        if (table.querySelector('td[colspan]')) {
            table.innerHTML = '';
        }
        
        const row = table.insertRow(0);  // Insère en haut
        
        // Heure
        const cellTime = row.insertCell(0);
        cellTime.textContent = formatTimestamp(event.timestamp_iso);
        cellTime.className = 'small';
        
        // Type
        const cellType = row.insertCell(1);
        const typeIcon = event.signal_type === 'AP' ? '⚡' : '〰️';
        const typeBadge = event.signal_type === 'AP' ? 'bg-warning' : 'bg-info';
        cellType.innerHTML = `<span class="badge ${typeBadge}">${typeIcon} ${event.signal_type}</span>`;
        
        // Amplitude
        const cellAmp = row.insertCell(2);
        cellAmp.textContent = (event.amplitude * 1000).toFixed(1) + ' mV';
        
        // Durée
        const cellDur = row.insertCell(3);
        cellDur.textContent = event.duration.toFixed(1) + ' s';
        
        // Limite à 50 événements affichés
        while (table.rows.length > 50) {
            table.deleteRow(table.rows.length - 1);
        }
    }
}

// ============================================
// LOGS SYSTÈME
// ============================================

function addLog(level, message, timestamp) {
    /**
     * Ajoute log au container
     * level: 'info', 'warning', 'error'
     */
    const container = document.getElementById('logs-container');
    
    // Retire message "connexion en cours" si présent
    if (container.querySelector('.fa-spin')) {
        container.innerHTML = '';
    }
    
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    
    const levelClass = `log-level-${level}`;
    const levelIcon = {
        'info': 'fa-info-circle',
        'warning': 'fa-exclamation-triangle',
        'error': 'fa-times-circle'
    }[level] || 'fa-circle';
    
    const timeStr = formatTimestamp(timestamp);
    
    logEntry.innerHTML = `
        <span class="log-timestamp">[${timeStr}]</span>
        <i class="fas ${levelIcon} ${levelClass}"></i>
        <span class="${levelClass}">${message}</span>
    `;
    
    container.insertBefore(logEntry, container.firstChild);
    
    // Limite à 100 logs
    while (container.children.length > 100) {
        container.removeChild(container.lastChild);
    }
}

// ============================================
// WEBSOCKET HANDLERS
// ============================================

socket.on('data_update', (data) => {
    updateChart(data.data);
});

socket.on('event_update', (data) => {
    addEvent(data.event);
    
    // Marqueur sur graphique (optionnel)
    if (data.event.event_type === 'end') {
        addEventMarker(data.event);
    }
});

socket.on('log_update', (data) => {
    const log = data.log;
    addLog(log.level, log.message, log.timestamp_iso);
});

// ============================================
// MARQUEURS ÉVÉNEMENTS SUR GRAPHIQUE
// ============================================

function addEventMarker(event) {
    /**
     * Ajoute marqueur vertical sur graphique pour événement
     */
    const timestamp = new Date(event.timestamp_iso);
    const eventType = event.signal_type || event.event_type;
    
    Plotly.relayout('signal-chart', {
        shapes: [{
            type: 'line',
            x0: timestamp,
            x1: timestamp,
            y0: 0,
            y1: 1,
            yref: 'paper',
            line: {
                color: eventType === 'AP' ? '#F39C12' : '#3498DB',
                width: 2,
                dash: 'dot'
            }
        }]
    });
}

// ============================================
// REQUÊTES INITIALES
// ============================================

function requestInitialData() {
    /**
     * Demande données initiales au serveur
     */
    // Données récentes
    socket.emit('request_data');
    
    // Événements récents
    socket.emit('request_events');
    
    // Via REST API aussi (backup)
    fetch('/api/data')
        .then(res => res.json())
        .then(data => {
            if (data.data) {
                updateChart(data.data);
            }
        })
        .catch(err => console.error('Erreur API data:', err));
    
    fetch('/api/events')
        .then(res => res.json())
        .then(data => {
            if (data.events) {
                data.events.forEach(event => {
                    if (event.event_type === 'end') {
                        addEvent(event);
                    }
                });
            }
        })
        .catch(err => console.error('Erreur API events:', err));
    
    fetch('/api/logs')
        .then(res => res.json())
        .then(data => {
            if (data.logs) {
                data.logs.reverse().forEach(log => {
                    addLog(log.level, log.message, log.timestamp_iso);
                });
            }
        })
        .catch(err => console.error('Erreur API logs:', err));
}

// ============================================
// INITIALISATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🌵 Dashboard initialisé');
    initChart();
});
