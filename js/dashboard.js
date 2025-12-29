// Dashboard Data Management
let dashboardData = null;
let activeFilters = {
    category: [],
    categoryL2: [],
    projectDirector: [],
    status: [],
    statusL2: [],
    projectManager: [],
    stage: [],
    stageL2: [],
    projectNumber: [],
    size: [],
    designAreaOffice: [],
    legalEntities: []
};

// Update Last Updated Timestamp
function updateLastUpdatedTime() {
    const now = new Date();
    const formatted = now.toLocaleString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });
    document.getElementById('lastUpdated').textContent = formatted;
}

// Initialize Dashboard
async function initDashboard() {
    updateLastUpdatedTime();
    try {
        const response = await fetch('data/dashboard-data.json');
        dashboardData = await response.json();
        
        updateSummaryCards();
        updateMetricCards();
        createGauges();
        createEVMChart();
        updateHealthSummary();
        updateActionItems();
        setupEventListeners();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Update Summary Cards
function updateSummaryCards() {
    if (!dashboardData) return;
    
    document.getElementById('projectsCount').textContent = dashboardData.summary.projects.toLocaleString();
    document.getElementById('budgetValue').textContent = `${(dashboardData.summary.budget / 1000).toFixed(0)}K`;
    document.getElementById('spentValue').textContent = `${(dashboardData.summary.spent / 1000).toFixed(2)}K`;
}

// Update Metric Card Values and Statuses
function updateMetricCards() {
    if (!dashboardData) return;
    
    const metrics = dashboardData.metrics;
    
    // Update CPI
    document.getElementById('cpiValue').textContent = metrics.cpi.displayValue;
    document.getElementById('cpiStatus').textContent = metrics.cpi.status;
    
    // Update SPI
    document.getElementById('spiValue').textContent = metrics.spi.displayValue;
    document.getElementById('spiStatus').textContent = metrics.spi.status;
    
    // Update EAC vs BAC
    document.getElementById('eacValue').textContent = metrics.eacVsBac.displayValue;
    document.getElementById('eacStatus').textContent = metrics.eacVsBac.status;
    
    // Update VAC
    document.getElementById('vacValue').textContent = metrics.vac.displayValue;
    document.getElementById('vacStatus').textContent = metrics.vac.status;
    
    // Update TCPI
    document.getElementById('tcpiValue').textContent = metrics.tcpi.displayValue;
    document.getElementById('tcpiStatus').textContent = metrics.tcpi.status;
    
    // Update Schedule Variance
    document.getElementById('svValue').textContent = metrics.scheduleVariance.displayValue;
    document.getElementById('svStatus').textContent = metrics.scheduleVariance.status;
}

// Create Gauge Charts
function createGauges() {
    if (!dashboardData) return;
    
    const metrics = dashboardData.metrics;
    
    // CPI Gauge
    createGauge('cpiGauge', metrics.cpi.value, metrics.cpi.color);
    
    // SPI Gauge
    createGauge('spiGauge', metrics.spi.value, metrics.spi.color);
    
    // EAC vs BAC Gauge
    createGauge('eacGauge', metrics.eacVsBac.value, metrics.eacVsBac.color);
    
    // VAC Gauge
    createGauge('vacGauge', 0.5, metrics.vac.color);
    
    // TCPI Gauge
    createGauge('tcpiGauge', metrics.tcpi.value, metrics.tcpi.color);
    
    // Schedule Variance Gauge
    createGauge('svGauge', 2, metrics.scheduleVariance.color);
}

// Create Individual Gauge
function createGauge(canvasId, value, colorType) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    // Set canvas size
    const width = 60;
    const height = 60;
    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    const centerX = width / 2;
    const centerY = height / 2 + 2;
    const radius = 20;
    
    // Determine color based on type
    let gaugeColor;
    if (colorType === 'green') {
        gaugeColor = '#10b981';
    } else if (colorType === 'yellow') {
        gaugeColor = '#f59e0b';
    } else {
        gaugeColor = '#ef4444';
    }
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw background arc
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, Math.PI * 0.75, Math.PI * 2.25);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Calculate gauge angle (normalize value between 0 and 1)
    let normalizedValue;
    if (canvasId === 'vacGauge') {
        normalizedValue = 0.15; // VAC at lower position
    } else if (canvasId === 'svGauge') {
        normalizedValue = 0.2; // Schedule Variance at lower position
    } else if (canvasId === 'tcpiGauge') {
        normalizedValue = Math.min(Math.max((value - 0.5) / 1.5, 0), 1); // TCPI normalized
    } else {
        normalizedValue = Math.min(Math.max(value / 2, 0), 1); // Standard normalization
    }
    
    const startAngle = Math.PI * 0.75;
    const sweepAngle = Math.PI * 1.5 * normalizedValue;
    const endAngle = startAngle + sweepAngle;
    
    // Draw gauge arc
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.lineWidth = 4;
    ctx.strokeStyle = gaugeColor;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Draw needle
    const needleAngle = endAngle;
    const needleLength = radius + 2;
    const needleX = centerX + Math.cos(needleAngle) * needleLength;
    const needleY = centerY + Math.sin(needleAngle) * needleLength;
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(needleX, needleY);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#0f172a';
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Draw center dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 2.5, 0, 2 * Math.PI);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
}

// Create EVM Chart
function createEVMChart() {
    if (!dashboardData) return;
    
    const ctx = document.getElementById('evmChart');
    if (!ctx) return;
    
    const evmData = dashboardData.evmTrends;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: evmData.labels,
            datasets: evmData.datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            family: 'Inter',
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: '#0f172a',
                    padding: 12,
                    titleFont: {
                        family: 'Inter',
                        size: 13,
                        weight: '600'
                    },
                    bodyFont: {
                        family: 'Inter',
                        size: 12
                    },
                    cornerRadius: 8
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: 'Inter',
                            size: 11
                        },
                        color: '#64748b'
                    }
                },
                y: {
                    beginAtZero: false,
                    min: 0.9,
                    max: 1.2,
                    grid: {
                        color: '#f1f5f9'
                    },
                    ticks: {
                        font: {
                            family: 'Inter',
                            size: 11
                        },
                        color: '#64748b',
                        callback: function(value) {
                            return value.toFixed(2);
                        }
                    }
                }
            },
            elements: {
                line: {
                    borderWidth: 2
                },
                point: {
                    radius: 4,
                    hoverRadius: 6,
                    borderWidth: 2,
                    backgroundColor: '#ffffff'
                }
            }
        }
    });
}

// Update Health Summary
function updateHealthSummary() {
    if (!dashboardData) return;
    
    document.getElementById('healthSummaryText').textContent = dashboardData.healthSummary.content;
}

// Update Action Items
function updateActionItems() {
    if (!dashboardData) return;
    
    const list = document.getElementById('actionItemsList');
    list.innerHTML = '';
    
    dashboardData.actionItems.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item.text;
        list.appendChild(li);
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Filter button
    const filterBtn = document.querySelector('.btn-filter');
    if (filterBtn) {
        filterBtn.addEventListener('click', openFilterModal);
    }
    
    // Close filter modal
    const closeBtn = document.querySelector('.filter-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeFilterModal);
    }
    
    // Close modal on background click
    const modal = document.querySelector('.filter-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeFilterModal();
            }
        });
    }
    
    // Filter checkboxes
    const checkboxes = document.querySelectorAll('.filter-option input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', handleFilterChange);
    });
    
    // Filter search
    const searchInput = document.querySelector('.filter-search');
    if (searchInput) {
        searchInput.addEventListener('input', handleFilterSearch);
    }
    
    // Initialize pre-selected filters
    initializePreselectedFilters();
    updateFilterBadge();
}

// Initialize Preselected Filters
function initializePreselectedFilters() {
    // Pre-check the checkboxes based on activeFilters
    Object.keys(activeFilters).forEach(filterType => {
        activeFilters[filterType].forEach(value => {
            const checkbox = document.querySelector(`input[data-filter-type="${filterType}"][value="${value}"]`);
            if (checkbox) {
                checkbox.checked = true;
            }
        });
    });
    
    // Update the active filters display in modal
    updateActiveFilters();
}

// Open Filter Modal
function openFilterModal() {
    const modal = document.querySelector('.filter-modal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Close Filter Modal
function closeFilterModal() {
    const modal = document.querySelector('.filter-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Handle Filter Change
function handleFilterChange(e) {
    const checkbox = e.target;
    const filterType = checkbox.dataset.filterType;
    const filterValue = checkbox.value;
    
    if (checkbox.checked) {
        if (!activeFilters[filterType].includes(filterValue)) {
            activeFilters[filterType].push(filterValue);
        }
    } else {
        activeFilters[filterType] = activeFilters[filterType].filter(v => v !== filterValue);
    }
    
    updateInlineFilterTags();
    updateActiveFilters();
    updateFilterBadge();
}

// Handle Filter Search
function handleFilterSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filterOptions = document.querySelectorAll('.filter-option');
    
    filterOptions.forEach(option => {
        const label = option.querySelector('label').textContent.toLowerCase();
        if (label.includes(searchTerm)) {
            option.style.display = 'flex';
        } else {
            option.style.display = 'none';
        }
    });
}

// Update Active Filters Display
function updateActiveFilters() {
    const container = document.querySelector('.active-filters');
    if (!container) return;
    
    container.innerHTML = '';
    
    Object.keys(activeFilters).forEach(filterType => {
        activeFilters[filterType].forEach(value => {
            const tag = document.createElement('div');
            tag.className = 'filter-tag';
            tag.innerHTML = `
                <span>${value}</span>
                <button onclick="removeFilter('${filterType}', '${value}')">×</button>
            `;
            container.appendChild(tag);
        });
    });
}

// Remove Filter
function removeFilter(filterType, value) {
    activeFilters[filterType] = activeFilters[filterType].filter(v => v !== value);
    
    // Uncheck the corresponding checkbox
    const checkbox = document.querySelector(`input[data-filter-type="${filterType}"][value="${value}"]`);
    if (checkbox) {
        checkbox.checked = false;
    }
    
    updateActiveFilters();
    updateFilterBadge();
}

// Update Filter Badge
function updateFilterBadge() {
    const filterBtn = document.querySelector('.btn-filter');
    let existingBadge = filterBtn.querySelector('.filter-badge');
    
    const totalFilters = Object.values(activeFilters).reduce((sum, arr) => sum + arr.length, 0);
    
    if (totalFilters > 0) {
        if (!existingBadge) {
            existingBadge = document.createElement('span');
            existingBadge.className = 'filter-badge';
            filterBtn.appendChild(existingBadge);
        }
        existingBadge.textContent = totalFilters;
    } else if (existingBadge) {
        existingBadge.remove();
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initDashboard);

// Remove Inline Filter
function removeInlineFilter(filterType, value) {
    activeFilters[filterType] = activeFilters[filterType].filter(v => v !== value);
    
    // Uncheck the corresponding checkbox in modal
    const checkbox = document.querySelector(`input[data-filter-type="${filterType}"][value="${value}"]`);
    if (checkbox) {
        checkbox.checked = false;
    }
    
    // Update displays
    updateInlineFilterTags();
    updateActiveFilters();
    updateFilterBadge();
}

// Update Inline Filter Tags
function updateInlineFilterTags() {
    const container = document.querySelector('.active-filter-tags');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Map filter types to display names
    const filterDisplayNames = {
        'category': 'Category',
        'categoryL2': 'Category L2',
        'projectDirector': 'Project Director',
        'status': 'Status',
        'statusL2': 'Status L2',
        'projectManager': 'Project Manager',
        'stage': 'Stage',
        'stageL2': 'Stage L2',
        'projectNumber': 'Project Number',
        'size': 'Size',
        'designAreaOffice': 'Design/Area Office',
        'legalEntities': 'Legal Entities'
    };
    
    // Show all active filters
    Object.keys(activeFilters).forEach(filterType => {
        activeFilters[filterType].forEach(value => {
            const tag = document.createElement('span');
            tag.className = 'filter-tag-inline';
            const displayName = filterDisplayNames[filterType] || filterType;
            tag.innerHTML = `${displayName}: ${value} <button onclick="removeInlineFilter('${filterType}', '${value}')">×</button>`;
            container.appendChild(tag);
        });
    });
}

// Make removeInlineFilter available globally
window.removeInlineFilter = removeInlineFilter;

// Flip Card Function
function flipCard(button) {
    const container = button.closest('.card-flip-container');
    if (container) {
        container.classList.toggle('flipped');
    }
}

// Make flipCard available globally
window.flipCard = flipCard;

// Clear All Filters Function
function clearAllFilters() {
    // Reset all filter arrays
    Object.keys(activeFilters).forEach(key => {
        activeFilters[key] = [];
    });
    
    // Uncheck all checkboxes
    const checkboxes = document.querySelectorAll('.filter-option input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Update all displays
    updateInlineFilterTags();
    updateActiveFilters();
    updateFilterBadge();
}

// Make clearAllFilters available globally
window.clearAllFilters = clearAllFilters;
