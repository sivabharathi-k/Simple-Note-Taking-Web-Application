// Global variables
let currentUserId = null;

let allNotes = [];
let currentSort = 'chronological';
let showFavoritesOnly = false;

// DOM elements
const userForm = document.getElementById('userForm');
const userSelect = document.getElementById('userSelect');
const noteForm = document.getElementById('noteForm');
const editForm = document.getElementById('editForm');
const searchInput = document.getElementById('searchInput');
const notesList = document.getElementById('notesList');
const notesCount = document.getElementById('notesCount');
const editModal = document.getElementById('editModal');

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadUsers();
    setupEventListeners();
});

// Event listeners
function setupEventListeners() {
    userForm.addEventListener('submit', handleUserRegistration);
    userSelect.addEventListener('change', handleUserSelection);
    noteForm.addEventListener('submit', handleNoteCreation);
    editForm.addEventListener('submit', handleNoteUpdate);
    
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('clearBtn').addEventListener('click', clearSearch);
    document.getElementById('sortOrder').addEventListener('change', handleSortChange);
    document.getElementById('favoritesBtn').addEventListener('click', toggleFavoritesOnly);
    document.getElementById('exportBtn').addEventListener('click', exportToPDF);
    
    searchInput.addEventListener('input', debounce(handleSearch, 300));
    
    // Close modal when clicking outside
    editModal.addEventListener('click', function(e) {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
}

// API functions
async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Check if response has content before parsing JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        }
        return null; // For DELETE operations that return no content
    } catch (error) {
        console.error('API call failed:', error);
        showToast('An error occurred. Please try again.', 'error');
        throw error;
    }
}

// User management
async function loadUsers() {
    try {
        const users = await apiCall('/api/users');
        updateUserSelect(users);
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

function updateUserSelect(users) {
    userSelect.innerHTML = '<option value="">Choose user...</option>';
    users.forEach(user => {
        const option = document.createElement('option');
        option.value = user.userId;
        option.textContent = `${user.name} (${user.email})`;
        userSelect.appendChild(option);
    });
}

async function handleUserRegistration(e) {
    e.preventDefault();
    
    const userData = {
        name: document.getElementById('userName').value,
        email: document.getElementById('userEmail').value,
        contact: document.getElementById('userContact').value
    };
    
    try {
        await apiCall('/api/users', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        showToast('User registered successfully!');
        userForm.reset();
        loadUsers();
    } catch (error) {
        showToast('Failed to register user', 'error');
    }
}

async function handleUserSelection(e) {
    const userId = e.target.value;
    if (userId) {
        currentUserId = userId;
        const selectedUser = userSelect.options[userSelect.selectedIndex].text;
        showUserSections(selectedUser);
        await loadUserNotes(userId);
    } else {
        hideUserSections();
    }
}

function showUserSections(userName) {
    document.getElementById('currentUserSection').style.display = 'block';
    document.getElementById('addNoteSection').style.display = 'block';
    document.getElementById('searchSection').style.display = 'block';
    document.getElementById('notesSection').style.display = 'block';
    
    document.getElementById('currentUserName').textContent = `Current User: ${userName}`;
}

function hideUserSections() {
    document.getElementById('currentUserSection').style.display = 'none';
    document.getElementById('addNoteSection').style.display = 'none';
    document.getElementById('searchSection').style.display = 'none';
    document.getElementById('notesSection').style.display = 'none';
    currentUserId = null;
    allNotes = [];
}

// Note management
async function loadUserNotes(userId) {
    try {
        let endpoint = `/api/users/${userId}/notes`;
        
        if (showFavoritesOnly) {
            endpoint = `/api/users/${userId}/notes/favorites`;
        } else if (currentSort === 'category') {
            endpoint = `/api/users/${userId}/notes/category-sorted`;
        }
        
        const notes = await apiCall(endpoint);
        allNotes = notes;
        displayNotes(notes);
    } catch (error) {
        console.error('Failed to load notes:', error);
        displayNotes([]);
    }
}

async function handleNoteCreation(e) {
    e.preventDefault();
    
    if (!currentUserId) {
        showToast('Please select a user first', 'error');
        return;
    }
    
    const noteData = {
        title: document.getElementById('noteTitle').value,
        content: document.getElementById('noteContent').innerHTML,
        category: document.getElementById('noteCategory').value,
        isPinned: document.getElementById('notePinned').checked,
        isFavorite: document.getElementById('noteFavorite').checked
    };
    
    try {
        await apiCall(`/api/users/${currentUserId}/notes`, {
            method: 'POST',
            body: JSON.stringify(noteData)
        });
        
        showToast('Note created successfully!');
        noteForm.reset();
        document.getElementById('noteContent').innerHTML = '';
        loadUserNotes(currentUserId);
    } catch (error) {
        showToast('Failed to create note', 'error');
    }
}

function displayNotes(notes) {
    notesCount.textContent = notes.length;
    
    if (notes.length === 0) {
        notesList.innerHTML = `
            <div class="empty-state">
                <h3>No notes found</h3>
                <p>Create your first note above!</p>
            </div>
        `;
        return;
    }
    
    notesList.innerHTML = notes.map(note => createNoteHTML(note)).join('');
}

function createNoteHTML(note) {
    const createdDate = new Date(note.createdAt).toLocaleDateString();
    const pinnedClass = note.isPinned ? 'pinned' : '';
    const favoriteClass = note.isFavorite ? 'favorite' : '';
    
    return `
        <div class="note-item ${pinnedClass} ${favoriteClass}">
            <div class="note-badges">
                ${note.isPinned ? '<span class="badge pinned">📌 Pinned</span>' : ''}
                ${note.isFavorite ? '<span class="badge favorite">⭐ Favorite</span>' : ''}
            </div>
            <div class="note-header">
                <h3 class="note-title">${escapeHtml(note.title)}</h3>
                <div class="note-actions">
                    <button class="pin-btn" onclick="togglePin(${note.noteId})">${note.isPinned ? '📌' : '📍'}</button>
                    <button class="favorite-btn" onclick="toggleFavorite(${note.noteId})">${note.isFavorite ? '⭐' : '☆'}</button>
                    <button class="edit-btn" onclick="openEditModal(${note.noteId})">Edit</button>
                    <button class="delete-btn" onclick="deleteNote(${note.noteId})">Delete</button>
                </div>
            </div>
            <div class="note-content">${note.content}</div>
            <div class="note-meta">
                <div>
                    ${note.category ? `<span class="note-category">${escapeHtml(note.category)}</span>` : ''}
                </div>
                <div>Created: ${createdDate}</div>
            </div>
        </div>
    `;
}

// Search functionality
async function handleSearch() {
    if (!currentUserId) return;
    
    const searchTerm = searchInput.value.trim();
    
    try {
        let notes;
        if (searchTerm) {
            notes = await apiCall(`/api/users/${currentUserId}/notes/search?query=${encodeURIComponent(searchTerm)}`);
        } else {
            notes = allNotes;
        }
        displayNotes(notes);
    } catch (error) {
        console.error('Search failed:', error);
    }
}

function clearSearch() {
    searchInput.value = '';
    displayNotes(allNotes);
}

// Edit modal
function openEditModal(noteId) {
    const note = allNotes.find(n => n.noteId === noteId);
    if (!note) return;
    
    document.getElementById('editNoteId').value = noteId;
    document.getElementById('editTitle').value = note.title;
    document.getElementById('editContent').innerHTML = note.content;
    document.getElementById('editCategory').value = note.category || '';
    document.getElementById('editPinned').checked = note.isPinned || false;
    document.getElementById('editFavorite').checked = note.isFavorite || false;
    
    editModal.style.display = 'block';
}

function closeEditModal() {
    editModal.style.display = 'none';
    editForm.reset();
}

async function handleNoteUpdate(e) {
    e.preventDefault();
    
    const noteId = document.getElementById('editNoteId').value;
    const noteData = {
        title: document.getElementById('editTitle').value,
        content: document.getElementById('editContent').innerHTML,
        category: document.getElementById('editCategory').value,
        isPinned: document.getElementById('editPinned').checked,
        isFavorite: document.getElementById('editFavorite').checked
    };
    
    try {
        await apiCall(`/api/notes/${noteId}`, {
            method: 'PUT',
            body: JSON.stringify(noteData)
        });
        
        showToast('Note updated successfully!');
        closeEditModal();
        loadUserNotes(currentUserId);
    } catch (error) {
        showToast('Failed to update note', 'error');
    }
}

async function deleteNote(noteId) {
    if (!confirm('Are you sure you want to delete this note?')) {
        return;
    }
    
    try {
        await apiCall(`/api/notes/${noteId}`, {
            method: 'DELETE'
        });
        showToast('Note deleted successfully!');
        loadUserNotes(currentUserId);
    } catch (error) {
        showToast('Failed to delete note', 'error');
    }
}

// Utility functions
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    document.getElementById('toastContainer').appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Rich text editor functions
function formatText(command) {
    document.execCommand(command, false, null);
    document.getElementById('noteContent').focus();
}

function formatEditText(command) {
    document.execCommand(command, false, null);
    document.getElementById('editContent').focus();
}

// New feature functions
async function handleSortChange(e) {
    currentSort = e.target.value;
    await loadUserNotes(currentUserId);
}

async function toggleFavoritesOnly() {
    showFavoritesOnly = !showFavoritesOnly;
    const btn = document.getElementById('favoritesBtn');
    btn.textContent = showFavoritesOnly ? '📋 All Notes' : '⭐ Favorites Only';
    await loadUserNotes(currentUserId);
}

async function togglePin(noteId) {
    try {
        await apiCall(`/api/notes/${noteId}/pin`, { method: 'PUT' });
        loadUserNotes(currentUserId);
    } catch (error) {
        showToast('Failed to toggle pin', 'error');
    }
}

async function toggleFavorite(noteId) {
    try {
        await apiCall(`/api/notes/${noteId}/favorite`, { method: 'PUT' });
        loadUserNotes(currentUserId);
    } catch (error) {
        showToast('Failed to toggle favorite', 'error');
    }
}

function exportToPDF() {
    const printWindow = window.open('', '_blank');
    const notesHTML = allNotes.map(note => `
        <div style="margin-bottom: 20px; padding: 15px; border: 1px solid #ddd;">
            <h3>${escapeHtml(note.title)}</h3>
            <div>${note.content}</div>
            <small>Category: ${note.category || 'None'} | Created: ${new Date(note.createdAt).toLocaleDateString()}</small>
        </div>
    `).join('');
    
    printWindow.document.write(`
        <html>
            <head><title>SimpleNote Export</title></head>
            <body>
                <h1>My Notes Export</h1>
                ${notesHTML}
            </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}