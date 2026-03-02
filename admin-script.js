// Admin Logic Controller
const AdminApp = {
    // Keys used in localStorage (Shared with index.html)
    KEYS: {
        USERS: 'SAK_EARN_USERS',
        SETTINGS: 'SAK_EARN_SETTINGS',
        WITHDRAWS: 'SAK_EARN_WITHDRAWS',
        ANNOUNCEMENT: 'SAK_EARN_ANNOUNCEMENT'
    },

    init() {
        if (!localStorage.getItem('adminLoggedIn')) {
            window.location.href = 'admin-login.html';
            return;
        }

        // Initialize Default Data if empty
        const config = this.getSettings();
        if (!config.tasks) {
            const defaults = {
                rewardPerTask: { level1: 0.05, level2: 0.08, level3: 0.12, level4: 0.20, level5: 0.35 },
                withdrawMin: { level1: 7, level2: 10, level3: 15, level4: 20, level5: 30 },
                paymentMethods: ['EasyPaisa', 'JazzCash', 'Bank Transfer', 'Nano Wallet'],
                tasks: [
                    { id: 1, t: 'Watch Video Ad', r: 0.50, duration: 30, i: 'fa-play', c: 'var(--primary)' },
                    { id: 2, t: 'Subscribe Channel', r: 1.00, duration: 15, i: 'fa-youtube', c: '#ff0000' }
                ]
            };
            this.saveSettings(defaults);
        }

        this.navigate('dashboard', document.querySelector('.nav-item.active'));
    },

    navigate(view, el) {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        if (el) el.classList.add('active');

        const content = document.getElementById('master-content');
        switch (view) {
            case 'dashboard': this.renderDashboard(content); break;
            case 'users': this.renderUsers(content); break;
            case 'withdraws': this.renderWithdraws(content); break;
            case 'tasks': this.renderTasks(content); break;
            case 'levels': this.renderLevels(content); break;
            case 'announcements': this.renderAnnouncements(content); break;
        }
    },

    // --- DATA FETCHERS ---
    getUsers() { return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]'); },
    getSettings() {
        return JSON.parse(localStorage.getItem(this.KEYS.SETTINGS) || '{}');
    },
    saveSettings(s) { localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(s)); },
    saveUsers(u) { localStorage.setItem(this.KEYS.USERS, JSON.stringify(u)); },

    // --- VIEW RENDERS ---
    renderDashboard(target) {
        const users = this.getUsers();
        const pendingWithdraws = users.reduce((count, u) => count + u.history.filter(h => h.status === 'Pending').length, 0);
        const totalEarnings = users.reduce((sum, u) => sum + u.balance, 0);

        target.innerHTML = `
            <div style="margin-bottom: 40px;">
                <h1 style="font-size: 28px; font-weight: 800;">Dashboard Overview</h1>
                <p style="color: var(--text-muted);">Real-time metrics of your platform</p>
            </div>

            <div class="stats-grid">
                <div class="stat-item">
                    <div class="stat-header">
                        <span class="nav-label">Total Users</span>
                        <i class="fas fa-users" style="color: var(--primary);"></i>
                    </div>
                    <div class="stat-val">${users.length}</div>
                    <div class="stat-change" style="color: var(--success);">+12% this week</div>
                </div>
                <div class="stat-item">
                    <div class="stat-header">
                        <span class="nav-label">Pending Payouts</span>
                        <i class="fas fa-clock" style="color: var(--warning);"></i>
                    </div>
                    <div class="stat-val">${pendingWithdraws}</div>
                    <div class="stat-change">Awaiting Approval</div>
                </div>
                <div class="stat-item">
                    <div class="stat-header">
                        <span class="nav-label">Total Liabilities</span>
                        <i class="fas fa-wallet" style="color: var(--danger);"></i>
                    </div>
                    <div class="stat-val">$${totalEarnings.toFixed(2)}</div>
                    <div class="stat-change">Current User Balances</div>
                </div>
            </div>

            <div class="card">
                <div class="card-title">Recent Registrations <a href="#" onclick="AdminApp.navigate('users')" style="font-size: 13px; color: var(--primary); text-decoration: none;">View All</a></div>
                <table class="data-table">
                    <thead>
                        <tr><th>User</th><th>Join Date</th><th>Level</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        ${users.reverse().slice(0, 5).map(u => `
                            <tr>
                                <td>
                                    <div class="user-cell">
                                        <img src="https://ui-avatars.com/api/?name=${u.name}&background=random" class="user-avatar">
                                        <div>
                                            <div style="font-weight: 600;">${u.name}</div>
                                            <div style="font-size: 12px; color: var(--text-muted);">${u.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>${u.joined || 'N/A'}</td>
                                <td><span class="status-badge" style="background: rgba(59, 130, 246, 0.1); color: var(--primary);">Level ${u.level}</span></td>
                                <td><div class="status-badge ${u.status === 'Blocked' ? 'status-blocked' : 'status-received'}">${u.status || 'Active'}</div></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderUsers(target) {
        const users = this.getUsers();
        target.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <div>
                    <h1 style="font-size: 28px; font-weight: 800;">User Management</h1>
                    <p style="color: var(--text-muted);">Manage accounts and permissions</p>
                </div>
                <div class="input-main" style="max-width: 300px; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-search"></i>
                    <input type="text" placeholder="Search email..." style="background: none; border: none; color: white; outline: none; width: 100%;">
                </div>
            </div>

            <div class="card">
                <table class="data-table">
                    <thead>
                        <tr><th>User Details</th><th>Level</th><th>Total Earn</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        ${users.map(u => `
                            <tr>
                                <td>
                                    <div style="font-weight: 600;">${u.name}</div>
                                    <div style="font-size: 12px; color: var(--text-muted);">${u.email}</div>
                                </td>
                                <td><button class="btn" style="background: var(--glass); padding: 5px 10px;" onclick="AdminApp.changeLevelPrompt('${u.email}')">Lvl ${u.level} <i class="fas fa-edit"></i></button></td>
                                <td style="font-weight: 700;">$${u.balance.toFixed(2)}</td>
                                <td><div class="status-badge ${u.status === 'Blocked' ? 'status-blocked' : 'status-received'}">${u.status || 'Active'}</div></td>
                                <td style="display: flex; gap: 10px;">
                                    <button class="btn btn-danger" onclick="AdminApp.toggleBlock('${u.email}')">
                                        ${u.status === 'Blocked' ? 'Unblock' : 'Block'}
                                    </button>
                                    <button class="btn" style="background: var(--primary); color: white;" onclick="AdminApp.editBalancePrompt('${u.email}')">Edit Bal</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderWithdraws(target) {
        const users = this.getUsers();
        const pending = [];
        users.forEach(u => {
            u.history.forEach((h, idx) => {
                if (h.type === 'Withdraw' && h.status === 'Pending') {
                    pending.push({ ...h, userEmail: u.email, historyIdx: idx, userName: u.name });
                }
            });
        });

        target.innerHTML = `
            <div style="margin-bottom: 30px;">
                <h1 style="font-size: 28px; font-weight: 800;">Withdrawal Requests</h1>
                <p style="color: var(--text-muted);">Process user payout requests</p>
            </div>

            <div class="card">
                <table class="data-table">
                    <thead>
                        <tr><th>User</th><th>Amount</th><th>Method</th><th>Date</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        ${pending.length ? pending.map(h => `
                            <tr>
                                <td>
                                    <div style="font-weight: 600;">${h.userName}</div>
                                    <div style="font-size: 12px; color: var(--text-muted);">${h.userEmail}</div>
                                </td>
                                <td style="font-weight: 800; color: var(--danger);">$${Math.abs(h.val).toFixed(2)}</td>
                                <td><span class="status-badge" style="background: var(--glass);">${h.method || 'Default'}</span></td>
                                <td>${h.date || 'Today'}</td>
                                <td style="display: flex; gap: 10px;">
                                    <button class="btn btn-primary" onclick="AdminApp.processWithdraw('${h.userEmail}', ${h.historyIdx}, 'Received')">
                                        <i class="fas fa-check"></i> Approve
                                    </button>
                                    <button class="btn btn-danger" onclick="AdminApp.processWithdraw('${h.userEmail}', ${h.historyIdx}, 'Rejected')">
                                        <i class="fas fa-times"></i> Decline
                                    </button>
                                </td>
                            </tr>
                        `).join('') : `<tr><td colspan="5" style="text-align: center; padding: 40px; color: var(--text-muted);">No pending requests</td></tr>`}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderTasks(target) {
        const s = this.getSettings();
        target.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <div>
                    <h1 style="font-size: 28px; font-weight: 800;">Task Manager</h1>
                    <p style="color: var(--text-muted);">Configure task rewards and requirements</p>
                </div>
                <button class="btn btn-primary" onclick="AdminApp.showTaskModal()">Add New Task <i class="fas fa-plus"></i></button>
            </div>

            <div class="card">
                <table class="data-table">
                    <thead>
                        <tr><th>ID</th><th>Task Title</th><th>Reward</th><th>Duration</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        ${s.tasks.map(t => `
                            <tr>
                                <td>#${t.id}</td>
                                <td style="font-weight: 600;">${t.t}</td>
                                <td style="color: var(--success); font-weight: 700;">$${t.r.toFixed(2)}</td>
                                <td>${t.duration || 30}s</td>
                                <td>
                                    <button class="btn btn-danger" onclick="AdminApp.deleteTask(${t.id})"><i class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },

    renderLevels(target) {
        const s = this.getSettings();
        target.innerHTML = `
            <div style="margin-bottom: 30px;">
                <h1 style="font-size: 28px; font-weight: 800;">Level Configuration</h1>
                <p style="color: var(--text-muted);">Define rewards per membership level</p>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                <div class="card">
                    <div class="card-title">Reward Per Task</div>
                    ${Object.keys(s.rewardPerTask).map(l => `
                        <div style="margin-bottom: 15px; display: flex; align-items: center; justify-content: space-between;">
                            <label style="text-transform: uppercase; font-size: 13px;">${l}</label>
                            <input type="number" step="0.01" class="input-main" style="max-width: 120px;" 
                                value="${s.rewardPerTask[l]}" onchange="AdminApp.updateConfig('rewardPerTask', '${l}', this.value)">
                        </div>
                    `).join('')}
                </div>
                <div class="card">
                    <div class="card-title">Min Withdrawal Limit</div>
                    ${Object.keys(s.withdrawMin).map(l => `
                        <div style="margin-bottom: 15px; display: flex; align-items: center; justify-content: space-between;">
                            <label style="text-transform: uppercase; font-size: 13px;">${l}</label>
                            <input type="number" step="1" class="input-main" style="max-width: 120px;" 
                                value="${s.withdrawMin[l]}" onchange="AdminApp.updateConfig('withdrawMin', '${l}', this.value)">
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    },

    renderAnnouncements(target) {
        const notice = localStorage.getItem(this.KEYS.ANNOUNCEMENT) || '';
        target.innerHTML = `
            <div style="margin-bottom: 30px;">
                <h1 style="font-size: 28px; font-weight: 800;">Global Broadcast</h1>
                <p style="color: var(--text-muted);">Send announcements to all users</p>
            </div>

            <div class="card">
                <div class="card-title">User Dashboard Notification</div>
                <textarea id="announcement-text" class="input-main" style="min-height: 150px; margin-bottom: 20px;" placeholder="Write your message here...">${notice}</textarea>
                <div style="display: flex; gap: 15px;">
                    <button class="btn btn-primary" onclick="AdminApp.saveAnnouncement()">Publish Broadcast <i class="fas fa-paper-plane"></i></button>
                    <button class="btn" style="background: var(--glass);" onclick="AdminApp.clearAnnouncement()">Clear Notice</button>
                </div>
            </div>
        `;
    },

    // --- LOGIC ACTIONS ---
    toggleBlock(email) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email);
        user.status = user.status === 'Blocked' ? 'Active' : 'Blocked';
        this.saveUsers(users);
        this.navigate('users');
    },

    editBalancePrompt(email) {
        const val = prompt('Enter new balance for ' + email);
        if (val === null) return;
        const users = this.getUsers();
        const user = users.find(u => u.email === email);
        user.balance = parseFloat(val);
        this.saveUsers(users);
        this.navigate('users');
    },

    changeLevelPrompt(email) {
        const val = prompt('Enter new level (1-5) for ' + email);
        if (val === null) return;
        const users = this.getUsers();
        const user = users.find(u => u.email === email);
        user.level = parseInt(val);
        this.saveUsers(users);
        this.navigate('users');
    },

    processWithdraw(email, idx, status) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email);
        const amount = Math.abs(user.history[idx].val);

        if (status === 'Received') {
            user.history[idx].status = 'Received';
            user.pending -= amount;
        } else {
            user.history[idx].status = 'Rejected';
            user.balance += amount; // Refund
            user.pending -= amount;
        }

        this.saveUsers(users);
        this.navigate('withdraws');
    },

    deleteTask(id) {
        const s = this.getSettings();
        s.tasks = s.tasks.filter(t => t.id !== id);
        this.saveSettings(s);
        this.navigate('tasks');
    },

    showTaskModal() {
        const title = prompt('Task Title:');
        const reward = prompt('Reward ($):');
        const duration = prompt('Watch Duration (seconds):');
        if (!title || !reward) return;

        const s = this.getSettings();
        s.tasks.push({
            id: Date.now(),
            t: title,
            r: parseFloat(reward),
            duration: parseInt(duration),
            i: 'fa-play',
            c: 'var(--primary)'
        });
        this.saveSettings(s);
        this.navigate('tasks');
    },

    updateConfig(cat, key, val) {
        const s = this.getSettings();
        s[cat][key] = parseFloat(val);
        this.saveSettings(s);
    },

    saveAnnouncement() {
        const text = document.getElementById('announcement-text').value;
        localStorage.setItem(this.KEYS.ANNOUNCEMENT, text);
        alert('Broadcast published!');
    },

    clearAnnouncement() {
        localStorage.removeItem(this.KEYS.ANNOUNCEMENT);
        document.getElementById('announcement-text').value = '';
        alert('Notice cleared!');
    },

    logout() {
        localStorage.removeItem('adminLoggedIn');
        window.location.href = 'admin-login.html';
    }
};

AdminApp.init();
