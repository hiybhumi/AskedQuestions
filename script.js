// Store data in localStorage
const USERS_KEY = 'quickdesk_users';
const TICKETS_KEY = 'quickdesk_tickets';
const CURRENT_USER_KEY = 'quickdesk_current_user';
const COMMENTS_KEY = 'quickdesk_comments';


if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify([]));
}
if (!localStorage.getItem(TICKETS_KEY)) {
    localStorage.setItem(TICKETS_KEY, JSON.stringify([]));
}
if (!localStorage.getItem(COMMENTS_KEY)) {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify([]));
}

// Helper functions
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getTickets() {
    return JSON.parse(localStorage.getItem(TICKETS_KEY)) || [];
}

function saveTickets(tickets) {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
}

function getComments() {
    return JSON.parse(localStorage.getItem(COMMENTS_KEY)) || [];
}

function saveComments(comments) {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
}

function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function clearCurrentUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

function generateId() {
    return Math.floor(Math.random() * 10000) + 1;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}


function showScreen(screenId) {

    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.add('hidden');
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('tickets-list').classList.add('hidden');
    document.getElementById('new-ticket-form').classList.add('hidden');
    document.getElementById('ticket-detail').classList.add('hidden');
    
    // Show the requested screen
    document.getElementById(screenId).classList.remove('hidden');
}

// Update navigation based on login status
function updateNavigation() {
    const currentUser = getCurrentUser();
    
    if (currentUser) {
        document.getElementById('login-btn').classList.add('hidden');
        document.getElementById('register-btn').classList.add('hidden');
        document.getElementById('logout-btn').classList.remove('hidden');
        document.getElementById('username-display').classList.remove('hidden');
        document.getElementById('username-display').textContent = currentUser.name;
    } else {
        document.getElementById('login-btn').classList.remove('hidden');
        document.getElementById('register-btn').classList.remove('hidden');
        document.getElementById('logout-btn').classList.add('hidden');
        document.getElementById('username-display').classList.add('hidden');
    }
}

// Update dashboard with ticket counts
function updateDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    // Update username
    document.getElementById('dashboard-username').textContent = currentUser.name;

    // Get tickets
    const allTickets = getTickets();
    let userTickets;
    
    if (currentUser.role === 'agent') {
        userTickets = allTickets; // Agents can see all tickets
    } else {
        userTickets = allTickets.filter(ticket => ticket.userId === currentUser.id);
    }

    // Update ticket counts
    document.getElementById('total-tickets').textContent = userTickets.length;
    document.getElementById('open-tickets').textContent = userTickets.filter(ticket => 
        ticket.status === 'Open' || ticket.status === 'In Progress'
    ).length;
    document.getElementById('resolved-tickets').textContent = userTickets.filter(ticket => 
        ticket.status === 'Resolved' || ticket.status === 'Closed'
    ).length;

    // Update recent tickets table
    const recentTicketsTable = document.getElementById('recent-tickets-table');
    recentTicketsTable.innerHTML = '';

    // Sort tickets
    const recentTickets = [...userTickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

    if (recentTickets.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="5" style="text-align: center; color: #666;">No tickets found</td>
        `;
        recentTicketsTable.appendChild(emptyRow);
    } else {
        recentTickets.forEach(ticket => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${ticket.id}</td>
                <td>${ticket.subject}</td>
                <td>${ticket.category}</td>
                <td><span class="status-badge status-${ticket.status.toLowerCase().replace(' ', '-')}">${ticket.status}</span></td>
                <td>${formatDate(ticket.createdAt)}</td>
            `;
            recentTicketsTable.appendChild(row);
        });
    }
}

// Update tickets list
function updateTicketsList() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    // Get tickets
    const allTickets = getTickets();
    let userTickets;
    
    if (currentUser.role === 'agent') {
        userTickets = allTickets; // Agents can see all tickets
    } else {
        userTickets = allTickets.filter(ticket => ticket.userId === currentUser.id);
    }

    // Apply filters
    const statusFilter = document.getElementById('status-filter').value;
    const searchQuery = document.getElementById('ticket-search').value.toLowerCase();
    
    let filteredTickets = userTickets;
    
    if (statusFilter !== 'all') {
        filteredTickets = filteredTickets.filter(ticket => ticket.status === statusFilter);
    }
    
    if (searchQuery) {
        filteredTickets = filteredTickets.filter(ticket => 
            ticket.subject.toLowerCase().includes(searchQuery) || 
            ticket.description.toLowerCase().includes(searchQuery)
        );
    }

    // Sort tickets 
    filteredTickets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Update tickets table
    const ticketsTable = document.getElementById('tickets-table');
    const noTicketsMessage = document.getElementById('no-tickets-message');
    
    ticketsTable.innerHTML = '';

    if (filteredTickets.length === 0) {
        noTicketsMessage.classList.remove('hidden');
    } else {
        noTicketsMessage.classList.add('hidden');
        
        filteredTickets.forEach(ticket => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>#${ticket.id}</td>
                <td>${ticket.subject}</td>
                <td>${ticket.category}</td>
                <td><span class="status-badge status-${ticket.status.toLowerCase().replace(' ', '-')}">${ticket.status}</span></td>
                <td>${formatDate(ticket.createdAt)}</td>
                <td>
                    <button class="view-ticket-btn" data-ticket-id="${ticket.id}" 
                        style="color: #4f46e5; background: none; border: none; cursor: pointer;">
                        View
                    </button>
                </td>
            `;
            ticketsTable.appendChild(row);
        });

        
        document.querySelectorAll('.view-ticket-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const ticketId = parseInt(this.getAttribute('data-ticket-id'));
                showTicketDetail(ticketId);
            });
        });
    }
}

// Show ticket details
function showTicketDetail(ticketId) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const tickets = getTickets();
    const ticket = tickets.find(t => t.id === ticketId);
    
    if (!ticket) {
        alert('Ticket not found');
        return;
    }

    // Update ticket details
    document.getElementById('detail-subject').textContent = ticket.subject;
    document.getElementById('detail-id').textContent = `ID: #${ticket.id}`;
    document.getElementById('detail-created').textContent = `Created: ${formatDate(ticket.createdAt)}`;
    document.getElementById('detail-category').textContent = `Category: ${ticket.category}`;
    document.getElementById('detail-description').textContent = ticket.description;
    
    const statusBadge = document.getElementById('detail-status-badge');
    statusBadge.textContent = ticket.status;
    statusBadge.className = `status-badge status-${ticket.status.toLowerCase().replace(' ', '-')}`;

    // Show/hide agent actions based on user role
    const agentActions = document.getElementById('agent-actions');
    if (currentUser.role === 'agent') {
        agentActions.classList.remove('hidden');
        document.getElementById('update-status').value = ticket.status;
    } else {
        agentActions.classList.add('hidden');
    }

    // Load comments
    loadTicketComments(ticketId);

    // Show ticket detail screen
    showScreen('ticket-detail');

    // Update status button event
    document.getElementById('update-status-btn').onclick = function() {
        const newStatus = document.getElementById('update-status').value;
        updateTicketStatus(ticket.id, newStatus);
    };

    // Comment form submission
    document.getElementById('comment-form').onsubmit = function(e) {
        e.preventDefault();
        const commentText = document.getElementById('comment-text').value.trim();
        if (commentText) {
            addComment(ticket.id, commentText);
            document.getElementById('comment-text').value = '';
        }
    };
}

// Load comments for a ticket
function loadTicketComments(ticketId) {
    const commentsContainer = document.getElementById('comments-container');
    commentsContainer.innerHTML = '';
    
    const comments = getComments().filter(c => c.ticketId === ticketId);
    
    if (comments.length === 0) {
        commentsContainer.innerHTML = '<div style="color: #666; font-style: italic;">No comments yet.</div>';
        return;
    }
    
    // Sort comments by date (oldest first)
    comments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    
    comments.forEach(comment => {
        const users = getUsers();
        const user = users.find(u => u.id === comment.userId);
        const userName = user ? user.name : 'Unknown User';
        const isAgent = user && user.role === 'agent';
        
        const commentElement = document.createElement('div');
        commentElement.style.padding = '10px';
        commentElement.style.marginBottom = '10px';
        commentElement.style.borderRadius = '4px';
        commentElement.style.backgroundColor = isAgent ? '#f0f7ff' : '#f5f5f5';
        
        commentElement.innerHTML = `
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <div style="font-weight: bold;">${userName} ${isAgent ? '<span style="background-color: #e3f2fd; color: #0d47a1; padding: 2px 6px; border-radius: 10px; font-size: 12px; margin-left: 5px;">Support Agent</span>' : ''}</div>
                <div style="color: #666; font-size: 12px;">${formatDate(comment.createdAt)}</div>
            </div>
            <p>${comment.text}</p>
        `;
        commentsContainer.appendChild(commentElement);
    });
}

// Update ticket status
function updateTicketStatus(ticketId, newStatus) {
    const tickets = getTickets();
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex !== -1) {
        tickets[ticketIndex].status = newStatus;
        saveTickets(tickets);
        
        // Add a system comment about the status change
        addComment(ticketId, `Status changed to "${newStatus}"`, true);
        
        // Refresh the ticket detail view
        showTicketDetail(ticketId);
    }
}

// Add a comment to a ticket
function addComment(ticketId, text, isSystem = false) {
    const currentUser = getCurrentUser();
    const comments = getComments();
    
    const newComment = {
        id: generateId(),
        ticketId: ticketId,
        userId: currentUser.id,
        text: text,
        isSystem: isSystem,
        createdAt: new Date().toISOString()
    };
    
    comments.push(newComment);
    saveComments(comments);
    
    // Refresh comments
    loadTicketComments(ticketId);
}


document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
        updateNavigation();
        showScreen('dashboard');
        updateDashboard();
    } else {
        showScreen('welcome-screen');
    }

    // Navigation
    document.getElementById('nav-dashboard').addEventListener('click', function() {
        showScreen('dashboard');
        updateDashboard();
    });

    document.getElementById('nav-tickets').addEventListener('click', function() {
        showScreen('tickets-list');
        updateTicketsList();
    });

    document.getElementById('nav-new-ticket').addEventListener('click', function() {
        showScreen('new-ticket-form');
    });

    // Login/Register buttons
    document.getElementById('login-btn').addEventListener('click', function() {
        showScreen('login-form');
    });

    document.getElementById('register-btn').addEventListener('click', function() {
        showScreen('register-form');
    });

    document.getElementById('welcome-login-btn').addEventListener('click', function() {
        showScreen('login-form');
    });

    document.getElementById('welcome-register-btn').addEventListener('click', function() {
        showScreen('register-form');
    });

    document.getElementById('go-to-register').addEventListener('click', function(e) {
        e.preventDefault();
        showScreen('register-form');
    });

    document.getElementById('go-to-login').addEventListener('click', function(e) {
        e.preventDefault();
        showScreen('login-form');
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', function() {
        clearCurrentUser();
        updateNavigation();
        showScreen('welcome-screen');
    });

    // Login form submission
    document.getElementById('login-form-element').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            setCurrentUser(user);
            updateNavigation();
            showScreen('dashboard');
            updateDashboard();
        } else {
            alert('Invalid email or password');
        }
    });

    // Register form submission
    document.getElementById('register-form-element').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;
        const role = document.querySelector('input[name="account-type"]:checked').value;
        
        if (password !== confirmPassword) {
            alert('Passwords do not match');
            return;
        }
        
        const users = getUsers();
        
        if (users.some(u => u.email === email)) {
            alert('Email already in use');
            return;
        }
        
        const newUser = {
            id: generateId(),
            name: name,
            email: email,
            password: password,
            role: role,
            createdAt: new Date().toISOString()
        };
        
        users.push(newUser);
        saveUsers(users);
        
        setCurrentUser(newUser);
        updateNavigation();
        showScreen('dashboard');
        updateDashboard();
    });

    // Create ticket buttons
    document.getElementById('create-ticket-btn').addEventListener('click', function() {
        showScreen('new-ticket-form');
    });

    document.getElementById('no-tickets-create-btn').addEventListener('click', function() {
        showScreen('new-ticket-form');
    });

    // Cancel ticket creation
    document.getElementById('cancel-ticket-btn').addEventListener('click', function() {
        showScreen('tickets-list');
        updateTicketsList();
    });

    // Ticket form submission
    document.getElementById('ticket-form-element').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentUser = getCurrentUser();
        if (!currentUser) return;
        
        const subject = document.getElementById('ticket-subject').value;
        const category = document.getElementById('ticket-category').value;
        const priority = document.getElementById('ticket-priority').value;
        const description = document.getElementById('ticket-description').value;
        
        const tickets = getTickets();
        
        const newTicket = {
            id: generateId(),
            userId: currentUser.id,
            subject: subject,
            category: category,
            priority: priority,
            description: description,
            status: 'Open',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        tickets.push(newTicket);
        saveTickets(tickets);
        
        // Reset form
        document.getElementById('ticket-form-element').reset();
        
        // Show ticket detail
        showTicketDetail(newTicket.id);
    });

    // Back to tickets button
    document.getElementById('back-to-tickets').addEventListener('click', function() {
        showScreen('tickets-list');
        updateTicketsList();
    });

    // Filter and search tickets
    document.getElementById('status-filter').addEventListener('change', updateTicketsList);
    document.getElementById('ticket-search').addEventListener('input', updateTicketsList);


    const users = getUsers();
    if (users.length === 0) {
        // Add sample users
        const sampleUsers = [
            {
                id: 1,
                name: 'John Doe',
                email: 'user@example.com',
                password: 'password',
                role: 'user',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: 'Support Agent',
                email: 'agent@example.com',
                password: 'password',
                role: 'agent',
                createdAt: new Date().toISOString()
            }
        ];
        saveUsers(sampleUsers);
        
        // Add sample tickets
        const sampleTickets = [
            {
                id: 101,
                userId: 1,
                subject: 'Cannot access my account',
                category: 'Account',
                priority: 'High',
                description: 'I am unable to log in to my account since yesterday. I have tried resetting my password but I am not receiving the reset email.',
                status: 'Open',
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 102,
                userId: 1,
                subject: 'Billing question',
                category: 'Billing',
                priority: 'Medium',
                description: 'I was charged twice for my subscription this month. Can you please check and refund the extra charge?',
                status: 'In Progress',
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        saveTickets(sampleTickets);
        
        // Add sample comments
        const sampleComments = [
            {
                id: 1001,
                ticketId: 102,
                userId: 2,
                text: 'I have checked your account and confirmed that there was a duplicate charge. I have initiated a refund which should be processed within 3-5 business days.',
                isSystem: false,
                createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 1002,
                ticketId: 102,
                userId: 1,
                text: 'Thank you for checking. I will wait for the refund.',
                isSystem: false,
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        saveComments(sampleComments);
    }
});

