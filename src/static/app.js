// Global variables
let isLoggedIn = false;
let systemMonitorInterval;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    createFloatingParticles();
    showWelcomeScreen();
});

// Create floating particles animation
function createFloatingParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
        particlesContainer.appendChild(particle);
    }
}

// Show welcome screen with animation
function showWelcomeScreen() {
    const welcomeScreen = document.getElementById('welcomeScreen');
    const loginScreen = document.getElementById('loginScreen');
    
    setTimeout(() => {
        welcomeScreen.style.opacity = '0';
        setTimeout(() => {
            welcomeScreen.style.display = 'none';
            loginScreen.style.display = 'flex';
            
            // Change welcome text
            setTimeout(() => {
                const welcomeText = document.querySelector('.welcome-text');
                if (welcomeText) {
                    welcomeText.textContent = 'Enter Username and Password';
                }
            }, 500);
        }, 1000);
    }, 3000);
}

// Handle login form submission
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const loginError = document.getElementById('loginError');
    
    try {
        const response = await fetch('/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            isLoggedIn = true;
            showMainContent();
            startSystemMonitoring();
        } else {
            loginError.innerHTML = '<div class="alert alert-danger">Invalid credentials</div>';
        }
    } catch (error) {
        loginError.innerHTML = '<div class="alert alert-danger">Login failed. Please try again.</div>';
    }
}

// Show main content after successful login
function showMainContent() {
    const loginScreen = document.getElementById('loginScreen');
    const mainContent = document.getElementById('mainContent');
    const welcomeUser = document.getElementById('welcomeUser');
    
    loginScreen.style.display = 'none';
    mainContent.style.display = 'block';
    
    // Update welcome message with animation
    setTimeout(() => {
        welcomeUser.textContent = 'Welcome to Facebook Tool';
        welcomeUser.style.animation = 'fadeInUp 1s ease-out';
    }, 500);
}

// Logout function
function logout() {
    fetch('/admin/logout', { method: 'POST' })
        .then(() => {
            isLoggedIn = false;
            if (systemMonitorInterval) {
                clearInterval(systemMonitorInterval);
            }
            location.reload();
        });
}

// Open modal function
function openModal(modalId) {
    const modal = new bootstrap.Modal(document.getElementById(modalId));
    modal.show();
    
    // Load specific content based on modal
    if (modalId === 'adminModal') {
        loadAdminContent();
    } else if (modalId === 'systemMonitorModal') {
        loadSystemMonitor();
    }
}

// Start system monitoring
function startSystemMonitoring() {
    updateSystemStatus();
    systemMonitorInterval = setInterval(updateSystemStatus, 5000);
}

// Update system status
async function updateSystemStatus() {
    try {
        const response = await fetch('/api/system-status');
        const data = await response.json();
        
        document.getElementById('cpuUsage').textContent = data.cpu_usage.toFixed(1);
        document.getElementById('memoryUsage').textContent = data.memory_usage.toFixed(1);
        document.getElementById('uptime').textContent = `${data.uptime_days}d ${data.uptime_hours}h ${data.uptime_minutes}m`;
        
        // Update status indicators based on usage
        updateStatusIndicators(data);
    } catch (error) {
        console.error('Failed to update system status:', error);
    }
}

// Update status indicators
function updateStatusIndicators(data) {
    const indicators = document.querySelectorAll('.status-indicator');
    
    indicators.forEach((indicator, index) => {
        indicator.className = 'status-indicator';
        
        if (index === 1) { // CPU
            if (data.cpu_usage > 80) indicator.classList.add('status-error');
            else if (data.cpu_usage > 60) indicator.classList.add('status-warning');
            else indicator.classList.add('status-online');
        } else if (index === 2) { // Memory
            if (data.memory_usage > 85) indicator.classList.add('status-error');
            else if (data.memory_usage > 70) indicator.classList.add('status-warning');
            else indicator.classList.add('status-online');
        } else {
            indicator.classList.add('status-online');
        }
    });
}

// Token Checker functionality
document.addEventListener('DOMContentLoaded', function() {
    const tokenCheckerForm = document.getElementById('tokenCheckerForm');
    if (tokenCheckerForm) {
        tokenCheckerForm.addEventListener('submit', handleTokenChecker);
    }
});

async function handleTokenChecker(e) {
    e.preventDefault();
    
    const token = document.getElementById('tokenInput').value.trim();
    const resultDiv = document.getElementById('tokenResult');
    
    if (!token) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Please enter a token</div>';
        return;
    }
    
    resultDiv.innerHTML = '<div class="alert alert-info">Checking token...</div>';
    
    try {
        const response = await fetch('/tools/token-checker', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token })
        });
        
        const data = await response.json();
        
        if (data.valid) {
            resultDiv.innerHTML = `
                <div class="alert alert-success">
                    <h6>Token is Valid!</h6>
                    <p><strong>User ID:</strong> ${data.user_id}</p>
                    <p><strong>Name:</strong> ${data.name}</p>
                </div>
            `;
        } else {
            resultDiv.innerHTML = '<div class="alert alert-danger">Invalid token</div>';
        }
    } catch (error) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Error checking token</div>';
    }
}

// UID Fetcher functionality
document.addEventListener('DOMContentLoaded', function() {
    const uidFetcherForm = document.getElementById('uidFetcherForm');
    if (uidFetcherForm) {
        uidFetcherForm.addEventListener('submit', handleUidFetcher);
    }
});

async function handleUidFetcher(e) {
    e.preventDefault();
    
    const token = document.getElementById('uidTokenInput').value.trim();
    const resultDiv = document.getElementById('uidResult');
    
    if (!token) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Please enter a token</div>';
        return;
    }
    
    resultDiv.innerHTML = '<div class="alert alert-info">Fetching UIDs...</div>';
    
    try {
        const response = await fetch('/tools/uid-fetcher', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token })
        });
        
        const data = await response.json();
        
        if (data.success && data.groups.length > 0) {
            let tableHTML = `
                <div class="alert alert-success">Found ${data.groups.length} groups/conversations</div>
                <table class="table table-dark table-striped">
                    <thead>
                        <tr>
                            <th>Group Name</th>
                            <th>Group UID</th>
                        </tr>
                    </thead>
                    <tbody>
            `;
            
            data.groups.forEach(group => {
                tableHTML += `
                    <tr>
                        <td>${group.name || 'Unnamed'}</td>
                        <td>${group.id}</td>
                    </tr>
                `;
            });
            
            tableHTML += '</tbody></table>';
            resultDiv.innerHTML = tableHTML;
        } else {
            resultDiv.innerHTML = '<div class="alert alert-warning">No groups found or invalid token</div>';
        }
    } catch (error) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Error fetching UIDs</div>';
    }
}

// Conversation Sender functionality
document.addEventListener('DOMContentLoaded', function() {
    const convoSenderForm = document.getElementById('convoSenderForm');
    if (convoSenderForm) {
        convoSenderForm.addEventListener('submit', handleConvoSender);
    }
});

async function handleConvoSender(e) {
    e.preventDefault();
    
    const convoId = document.getElementById('convoId').value.trim();
    const haterName = document.getElementById('haterName').value.trim();
    const tokens = document.getElementById('convoTokens').value.trim().split('\n').filter(t => t.trim());
    const messages = document.getElementById('convoMessages').value.trim().split('\n').filter(m => m.trim());
    const interval = parseInt(document.getElementById('convoInterval').value);
    const resultDiv = document.getElementById('convoResult');
    
    if (!convoId || !haterName || tokens.length === 0 || messages.length === 0) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Please fill all fields</div>';
        return;
    }
    
    resultDiv.innerHTML = '<div class="alert alert-info">Starting conversation sender...</div>';
    
    try {
        const response = await fetch('/tools/convo-sender', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                thread_id: convoId,
                hater_name: haterName,
                tokens: tokens,
                messages: messages,
                time_interval: interval
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            resultDiv.innerHTML = `
                <div class="alert alert-success">
                    <h6>Task Started Successfully!</h6>
                    <p><strong>Task ID:</strong> ${data.task_id}</p>
                    <p>Messages are being sent. You can stop this task using the Task ID.</p>
                </div>
            `;
        } else {
            resultDiv.innerHTML = '<div class="alert alert-danger">Failed to start task</div>';
        }
    } catch (error) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Error starting conversation sender</div>';
    }
}

// Post Commenter functionality
document.addEventListener('DOMContentLoaded', function() {
    const postCommenterForm = document.getElementById('postCommenterForm');
    if (postCommenterForm) {
        postCommenterForm.addEventListener('submit', handlePostCommenter);
    }
});

async function handlePostCommenter(e) {
    e.preventDefault();
    
    const postId = document.getElementById('postId').value.trim();
    const haterName = document.getElementById('postHaterName').value.trim();
    const credentialType = document.getElementById('credentialType').value;
    const credentials = document.getElementById('postCredentials').value.trim().split('\n').filter(c => c.trim());
    const comments = document.getElementById('postComments').value.trim().split('\n').filter(c => c.trim());
    const interval = parseInt(document.getElementById('postInterval').value);
    const resultDiv = document.getElementById('postResult');
    
    if (!postId || !haterName || credentials.length === 0 || comments.length === 0) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Please fill all fields</div>';
        return;
    }
    
    resultDiv.innerHTML = '<div class="alert alert-info">Starting post commenter...</div>';
    
    try {
        const response = await fetch('/tools/post-commenter', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                post_id: postId,
                hater_name: haterName,
                credentials_type: credentialType,
                credentials: credentials,
                comments: comments,
                time_interval: interval
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            resultDiv.innerHTML = `
                <div class="alert alert-success">
                    <h6>Task Started Successfully!</h6>
                    <p><strong>Task ID:</strong> ${data.task_id}</p>
                    <p>Comments are being posted. You can stop this task using the Task ID.</p>
                </div>
            `;
        } else {
            resultDiv.innerHTML = '<div class="alert alert-danger">Failed to start task</div>';
        }
    } catch (error) {
        resultDiv.innerHTML = '<div class="alert alert-danger">Error starting post commenter</div>';
    }
}

// Load admin content
async function loadAdminContent() {
    const systemInfo = document.getElementById('systemInfo');
    
    try {
        const response = await fetch('/admin/system-info');
        const data = await response.json();
        
        if (data.error) {
            systemInfo.innerHTML = '<div class="alert alert-danger">Unauthorized access</div>';
            return;
        }
        
        const formatBytes = (bytes) => {
            const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
            if (bytes === 0) return '0 Byte';
            const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
            return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
        };
        
        systemInfo.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <h6>CPU Information</h6>
                    <p><strong>Usage:</strong> ${data.cpu.usage_percent.toFixed(1)}%</p>
                    <p><strong>Cores:</strong> ${data.cpu.count}</p>
                    <p><strong>Frequency:</strong> ${data.cpu.frequency ? (data.cpu.frequency / 1000).toFixed(2) + ' GHz' : 'N/A'}</p>
                </div>
                <div class="col-md-6">
                    <h6>Memory Information</h6>
                    <p><strong>Usage:</strong> ${data.memory.percent.toFixed(1)}%</p>
                    <p><strong>Total:</strong> ${formatBytes(data.memory.total)}</p>
                    <p><strong>Used:</strong> ${formatBytes(data.memory.used)}</p>
                    <p><strong>Available:</strong> ${formatBytes(data.memory.available)}</p>
                </div>
            </div>
            <div class="row mt-3">
                <div class="col-md-6">
                    <h6>Disk Information</h6>
                    <p><strong>Usage:</strong> ${data.disk.percent.toFixed(1)}%</p>
                    <p><strong>Total:</strong> ${formatBytes(data.disk.total)}</p>
                    <p><strong>Used:</strong> ${formatBytes(data.disk.used)}</p>
                    <p><strong>Free:</strong> ${formatBytes(data.disk.free)}</p>
                </div>
                <div class="col-md-6">
                    <h6>System Information</h6>
                    <p><strong>Uptime:</strong> ${data.uptime.days}d ${data.uptime.hours}h ${data.uptime.minutes}m</p>
                    <p><strong>Processes:</strong> ${data.processes}</p>
                    <p><strong>Boot Time:</strong> ${new Date(data.boot_time).toLocaleString()}</p>
                </div>
            </div>
            <div class="row mt-3">
                <div class="col-12">
                    <h6>Network Information</h6>
                    <p><strong>Bytes Sent:</strong> ${formatBytes(data.network.bytes_sent)}</p>
                    <p><strong>Bytes Received:</strong> ${formatBytes(data.network.bytes_recv)}</p>
                    <p><strong>Packets Sent:</strong> ${data.network.packets_sent.toLocaleString()}</p>
                    <p><strong>Packets Received:</strong> ${data.network.packets_recv.toLocaleString()}</p>
                </div>
            </div>
        `;
    } catch (error) {
        systemInfo.innerHTML = '<div class="alert alert-danger">Error loading system information</div>';
    }
}

// Load system monitor
function loadSystemMonitor() {
    updateSystemMonitorDisplay();
    const monitorInterval = setInterval(updateSystemMonitorDisplay, 2000);
    
    // Clear interval when modal is closed
    const modal = document.getElementById('systemMonitorModal');
    modal.addEventListener('hidden.bs.modal', () => {
        clearInterval(monitorInterval);
    });
}

// Update system monitor display
async function updateSystemMonitorDisplay() {
    try {
        const response = await fetch('/api/system-status');
        const data = await response.json();
        
        // Update progress bars
        const cpuProgress = document.getElementById('cpuProgress');
        const memoryProgress = document.getElementById('memoryProgress');
        
        cpuProgress.style.width = data.cpu_usage + '%';
        cpuProgress.textContent = data.cpu_usage.toFixed(1) + '%';
        
        memoryProgress.style.width = data.memory_usage + '%';
        memoryProgress.textContent = data.memory_usage.toFixed(1) + '%';
        
        // Update detailed info
        const detailedInfo = document.getElementById('detailedSystemInfo');
        detailedInfo.innerHTML = `
            <div class="row">
                <div class="col-md-4">
                    <h6>CPU</h6>
                    <p>Usage: ${data.cpu_usage.toFixed(1)}%</p>
                </div>
                <div class="col-md-4">
                    <h6>Memory</h6>
                    <p>Usage: ${data.memory_usage.toFixed(1)}%</p>
                    <p>Total: ${data.memory_total} GB</p>
                    <p>Used: ${data.memory_used} GB</p>
                </div>
                <div class="col-md-4">
                    <h6>Disk</h6>
                    <p>Usage: ${data.disk_usage.toFixed(1)}%</p>
                    <p>Total: ${data.disk_total} GB</p>
                    <p>Used: ${data.disk_used} GB</p>
                </div>
            </div>
            <div class="row mt-3">
                <div class="col-12">
                    <h6>System Uptime</h6>
                    <p>${data.uptime_days} days, ${data.uptime_hours} hours, ${data.uptime_minutes} minutes</p>
                    <div class="alert alert-info">
                        <i class="fas fa-info-circle"></i> System has been running continuously for ${data.uptime_days} days
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Failed to update system monitor:', error);
    }
}
