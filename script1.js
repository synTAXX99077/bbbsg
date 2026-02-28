// ===== STATE MANAGEMENT =====
let books = [];
let currentFilters = {
    search: '',
    location: '',
    condition: '',
    hideSold: false
};
let jwtToken = null;
let currentUser = null;

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    // Get JWT and user info from localStorage
    jwtToken = localStorage.getItem('jwtToken');
    try {
        currentUser = JSON.parse(localStorage.getItem('user'));
    } catch {
        currentUser = null;
    }
    initializeNavigation();
    initializeForm();
    initializeFilters();
    fetchBooksFromAPI();
    // Optionally show user info in header
    if (currentUser) {
        const header = document.querySelector('.header .container');
        if (header) {
            const userDiv = document.createElement('div');
            userDiv.className = 'user-info';
            userDiv.innerHTML = `<span>Welcome, ${currentUser.name || currentUser.email}</span> <button id="logoutBtn">Logout</button>`;
            header.appendChild(userDiv);
            document.getElementById('logoutBtn').onclick = () => {
                localStorage.removeItem('jwtToken');
                localStorage.removeItem('user');
                window.location.href = 'index.html';
            };
        }
    }
});
// Side panel toggle logic removed

// ===== NAVIGATION =====
function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetSection = btn.dataset.section;

            // Update active button
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update active section
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === `${targetSection}-section`) {
                    section.classList.add('active');
                }
            });
        });
    });
}

// ===== API INTEGRATION =====
const API_BASE = 'http://localhost:5000/api';

async function fetchBooksFromAPI() {
    try {
        const res = await fetch(`${API_BASE}/books`);
        books = await res.json();
        populateLocationFilter();
        displayBooks();
    } catch (err) {
        showToast('Failed to fetch books', 'error');
    }
}

async function createBookAPI(formData) {
    try {
        const res = await fetch(`${API_BASE}/books`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${jwtToken}` },
            body: formData
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to add book');
        await fetchBooksFromAPI();
        return true;
    } catch (err) {
        showToast(err.message, 'error');
        return false;
    }
}

async function deleteBookAPI(bookId) {
    try {
        const res = await fetch(`${API_BASE}/books/${bookId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${jwtToken}` }
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete book');
        await fetchBooksFromAPI();
        return true;
    } catch (err) {
        showToast(err.message, 'error');
        return false;
    }
}

// ===== FILE UPLOAD HANDLING =====
let uploadedImageData = null;

function initializeImageUpload() {
    const imageInput = document.getElementById('book-image');
    const imagePreview = document.getElementById('image-preview');
    
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showToast('Image size must be less than 5MB', 'error');
                imageInput.value = '';
                return;
            }
            
            // Validate file type
            if (!file.type.startsWith('image/')) {
                showToast('Please select a valid image file', 'error');
                imageInput.value = '';
                return;
            }
            
            // Create preview and store base64
            const reader = new FileReader();
            reader.onload = (event) => {
                uploadedImageData = event.target.result;
                imagePreview.innerHTML = `
                    <img src="${uploadedImageData}" alt="Preview">
                    <button type="button" class="remove-preview" onclick="removeImagePreview()">
                        <i class="fas fa-times"></i> Remove
                    </button>
                `;
                imagePreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        }
    });
}

function removeImagePreview() {
    const imageInput = document.getElementById('book-image');
    const imagePreview = document.getElementById('image-preview');
    
    imageInput.value = '';
    uploadedImageData = null;
    imagePreview.style.display = 'none';
    imagePreview.innerHTML = '';
}

// ===== FORM HANDLING =====
function initializeForm() {
    const form = document.getElementById('sell-form');
    initializeImageUpload();
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!jwtToken) {
            showToast('Log in to sell books', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1200);
            return;
        }
        const imageInput = document.getElementById('book-image');
        const file = imageInput.files[0];
        const formData = new FormData();
        formData.append('title', document.getElementById('book-title').value);
        formData.append('author', document.getElementById('book-author').value);
        formData.append('condition', document.getElementById('book-condition').value);
        formData.append('price', document.getElementById('book-price').value);
        formData.append('description', document.getElementById('book-description').value);
        formData.append('sellerName', document.getElementById('seller-name').value);
        formData.append('sellerPhone', document.getElementById('seller-phone').value);
        formData.append('sellerEmail', document.getElementById('seller-email').value);
        formData.append('sellerLocation', document.getElementById('seller-location').value);
        if (file) formData.append('image', file);
        const success = await createBookAPI(formData);
        if (success) {
            form.reset();
            uploadedImageData = null;
            document.getElementById('image-preview').style.display = 'none';
            document.getElementById('image-preview').innerHTML = '';
            showToast('Book listed successfully!', 'success');
            document.querySelector('.nav-btn[data-section="buy"]').click();
        }
    });
}

// ===== FILTERS =====
function initializeFilters() {
    const searchInput = document.getElementById('search-input');
    const locationFilter = document.getElementById('location-filter');
    const conditionFilter = document.getElementById('condition-filter');
    const hideSoldCheckbox = document.getElementById('hide-sold');

    searchInput.addEventListener('input', (e) => {
        currentFilters.search = e.target.value.toLowerCase();
        displayBooks();
    });

    locationFilter.addEventListener('change', (e) => {
        currentFilters.location = e.target.value;
        displayBooks();
    });

    conditionFilter.addEventListener('change', (e) => {
        currentFilters.condition = e.target.value;
        displayBooks();
    });

    hideSoldCheckbox.addEventListener('change', (e) => {
        currentFilters.hideSold = e.target.checked;
        displayBooks();
    });
}

function populateLocationFilter() {
    const locationFilter = document.getElementById('location-filter');
    const locations = [...new Set(books.map(book => book.seller.location))];
    
    // Keep the current selection
    const currentValue = locationFilter.value;
    
    // Clear and rebuild options
    locationFilter.innerHTML = '<option value="">All Locations</option>';
    
    locations.sort().forEach(location => {
        const option = document.createElement('option');
        option.value = location;
        option.textContent = location;
        locationFilter.appendChild(option);
    });
    
    // Restore selection if it still exists
    if (locations.includes(currentValue)) {
        locationFilter.value = currentValue;
    }
}

// ===== DISPLAY BOOKS =====
function displayBooks() {
    const container = document.getElementById('books-container');
    
    // Filter books
    let filteredBooks = books.filter(book => {
        // Search filter
        if (currentFilters.search) {
            const searchTerm = currentFilters.search;
            const matchesSearch = 
                book.title.toLowerCase().includes(searchTerm) ||
                book.author.toLowerCase().includes(searchTerm) ||
                book.description.toLowerCase().includes(searchTerm);
            
            if (!matchesSearch) return false;
        }
        
        // Location filter
        if (currentFilters.location && book.seller.location !== currentFilters.location) {
            return false;
        }
        
        // Condition filter
        if (currentFilters.condition && book.condition !== currentFilters.condition) {
            return false;
        }
        
        // Hide sold filter
        if (currentFilters.hideSold && book.sold) {
            return false;
        }
        
        return true;
    });

    // Sort by date (newest first)
    filteredBooks.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

    // Display books
    if (filteredBooks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book"></i>
                <h3>No books found</h3>
                <p>Try adjusting your filters or be the first to list a book!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredBooks.map(book => createBookCard(book)).join('');
    
    // Add event listeners to action buttons
    attachBookEventListeners();
}

function createBookCard(book) {
    const conditionEmoji = {
        'new': '✨',
        'like-new': '⭐',
        'good': '👍',
        'fair': '📖'
    };

    return `
        <div class="book-card ${book.sold ? 'sold' : ''}" data-book-id="${book.id}">
            <img src="${book.image}" alt="${book.title}" class="book-image" onerror="this.src='https://via.placeholder.com/280x250/667eea/ffffff?text=No+Image'">
            <div class="book-info">
                <h3 class="book-title">${escapeHtml(book.title)}</h3>
                <p class="book-author">by ${escapeHtml(book.author)}</p>
                ${book.description ? `<p class="book-description">${escapeHtml(book.description)}</p>` : ''}
                
                <div class="book-meta">
                    <span class="book-condition">
                        <i class="fas fa-star"></i>
                        ${conditionEmoji[book.condition]} ${formatCondition(book.condition)}
                    </span>
                    <span class="book-price">$${book.price.toFixed(2)}</span>
                </div>

                <div class="seller-info">
                    <h4><i class="fas fa-user"></i> Seller Information</h4>
                    <div class="contact-item">
                        <i class="fas fa-user-circle"></i>
                        <span>${escapeHtml(book.seller.name)}</span>
                    </div>
                    <div class="contact-item">
                        <i class="fas fa-phone"></i>
                        <span>${escapeHtml(book.seller.phone)}</span>
                    </div>
                    <div class="contact-item">
                        <i class="fas fa-envelope"></i>
                        <span>${escapeHtml(book.seller.email)}</span>
                    </div>
                    <div class="contact-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${escapeHtml(book.seller.location)}</span>
                    </div>
                </div>

                <div class="book-actions">
                    <button class="btn-sold" data-action="mark-sold" ${book.sold ? 'disabled' : ''}>
                        <i class="fas fa-check-circle"></i>
                        ${book.sold ? 'Sold' : 'Mark as Sold'}
                    </button>
                    <button class="btn-delete" data-action="delete">
                        <i class="fas fa-trash"></i>
                        Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

function attachBookEventListeners() {
    const bookCards = document.querySelectorAll('.book-card');
    
    bookCards.forEach(card => {
        const bookId = parseInt(card.dataset.bookId);
        
        const soldBtn = card.querySelector('[data-action="mark-sold"]');
        const deleteBtn = card.querySelector('[data-action="delete"]');
        
        if (soldBtn && !soldBtn.disabled) {
            soldBtn.addEventListener('click', () => markBookAsSold(bookId));
        }
        
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => deleteBook(bookId));
        }
    });
}

// ===== BOOK ACTIONS =====
async function markBookAsSold(bookId) {
    // Optionally implement mark as sold via backend
    showToast('Mark as sold not implemented yet', 'error');
}

async function deleteBook(bookId) {
    if (!jwtToken) {
        showToast('You must be logged in to delete a book', 'error');
        return;
    }
    if (confirm('Are you sure you want to delete this book listing?')) {
        await deleteBookAPI(bookId);
    }
}
// Authentication logic removed

// ===== UTILITY FUNCTIONS =====
function formatCondition(condition) {
    return condition.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;
    
    // Add icon
    const icon = document.createElement('i');
    icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
    toast.insertBefore(icon, toast.firstChild);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== SAMPLE DATA (Optional - for demonstration) =====
// Uncomment the following to add sample books on first load
/*
if (books.length === 0) {
    const sampleBooks = [
        {
            id: Date.now(),
            title: "The Great Gatsby",
            author: "F. Scott Fitzgerald",
            condition: "good",
            price: 12.99,
            image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&h=400&fit=crop",
            description: "A classic American novel set in the Jazz Age.",
            seller: {
                name: "John Smith",
                phone: "(555) 123-4567",
                email: "john@example.com",
                location: "New York, NY"
            },
            sold: false,
            dateAdded: new Date().toISOString()
        },
        {
            id: Date.now() + 1,
            title: "To Kill a Mockingbird",
            author: "Harper Lee",
            condition: "like-new",
            price: 15.50,
            image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop",
            description: "A gripping tale of racial injustice and childhood innocence.",
            seller: {
                name: "Jane Doe",
                phone: "(555) 987-6543",
                email: "jane@example.com",
                location: "Boston, MA"
            },
            sold: false,
            dateAdded: new Date().toISOString()
        },
        {
            id: Date.now() + 2,
            title: "1984",
            author: "George Orwell",
            condition: "new",
            price: 18.99,
            image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=300&h=400&fit=crop",
            description: "A dystopian social science fiction novel.",
            seller: {
                name: "Mike Johnson",
                phone: "(555) 456-7890",
                email: "mike@example.com",
                location: "San Francisco, CA"
            },
            sold: false,
            dateAdded: new Date().toISOString()
        }
    ];
    
    books = sampleBooks;
    saveBooksToStorage();
    displayBooks();
    populateLocationFilter();
}
*/