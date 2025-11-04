// DOM Elements
const searchInput = document.querySelector('.search-input');
const searchButton = document.querySelector('.search-button');
const booksGrid = document.querySelector('.books-grid');

// API Base URL
const OPEN_LIBRARY_API = 'https://openlibrary.org';

// Event Listeners
searchButton.addEventListener('click', handleSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

// Main search handler
async function handleSearch() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        showError('Te rog introdu un termen de căutare');
        return;
    }

    try {
        showLoading();
        const results = await searchBooks(searchTerm);
        displayResults(results);
    } catch (error) {
        showError('A apărut o eroare în timpul căutării. Te rog încearcă din nou.');
        console.error('Search error:', error);
    }
}

// Fetch books from Open Library API
async function searchBooks(query) {
    const response = await fetch(`${OPEN_LIBRARY_API}/search.json?q=${encodeURIComponent(query)}&limit=20`);
    
    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.docs;
}

// Display results in the grid
function displayResults(books) {
    clearResults();

    if (!books || books.length === 0) {
        showError('Nu au fost găsite cărți. Încearcă alți termeni de căutare.');
        return;
    }

    books.forEach(book => {
        const bookCard = createBookCard(book);
        booksGrid.appendChild(bookCard);
    });
}

// Create a card element for a book
function createBookCard(book) {
    const card = document.createElement('div');
    card.className = 'book-card';

    // Create cover image
    const coverUrl = book.cover_i 
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
        : 'https://via.placeholder.com/200x300?text=No+Cover';

    const coverImg = document.createElement('img');
    coverImg.className = 'book-cover';
    coverImg.src = coverUrl;
    coverImg.alt = `Coperta cărții ${book.title}`;
    coverImg.onerror = () => {
        coverImg.src = 'https://via.placeholder.com/200x300?text=No+Cover';
    };

    // Create book info container
    const infoDiv = document.createElement('div');
    infoDiv.className = 'book-info';

    // Add title
    const title = document.createElement('h3');
    title.className = 'book-title';
    title.textContent = book.title;

    // Add author(s)
    const author = document.createElement('p');
    author.className = 'book-author';
    author.textContent = book.author_name 
        ? book.author_name.join(', ')
        : 'Autor necunoscut';

    // Add additional details
    const details = document.createElement('div');
    details.className = 'book-details';
    details.textContent = `${book.first_publish_year || 'An necunoscut'} • ${book.language?.[0] || 'Limbă necunoscută'}`;

    // Assemble the card
    infoDiv.appendChild(title);
    infoDiv.appendChild(author);
    infoDiv.appendChild(details);
    card.appendChild(coverImg);
    card.appendChild(infoDiv);

    // Add click event to open book details on Open Library
    if (book.key) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            window.open(`${OPEN_LIBRARY_API}${book.key}`, '_blank');
        });
    }

    return card;
}

// Utility functions
function clearResults() {
    booksGrid.innerHTML = '';
}

function showLoading() {
    clearResults();
    for (let i = 0; i < 6; i++) {
        const loadingCard = document.createElement('div');
        loadingCard.className = 'book-card loading';
        booksGrid.appendChild(loadingCard);
    }
}

function showError(message) {
    clearResults();
    const errorDiv = document.createElement('div');
    errorDiv.style.textAlign = 'center';
    errorDiv.style.width = '100%';
    errorDiv.style.padding = '2rem';
    errorDiv.style.color = '#dc2626';
    errorDiv.textContent = message;
    booksGrid.appendChild(errorDiv);
}