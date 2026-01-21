const API_KEY = "3e848e11"; 
const MOVIE_GRID = document.getElementById('movieGrid');
const WATCHLIST_GRID = document.getElementById('watchlistGrid');
const SEARCH_INPUT = document.getElementById('searchInput');

let watchlist = JSON.parse(localStorage.getItem('myMovieHubWatchlist')) || [];

document.addEventListener('DOMContentLoaded', () => {
    renderMoviesToGrid('Marvel', MOVIE_GRID); 
    updateWatchlistUI();
    checkUserStatus(); // User login hai ya nahi check karein

    const allLinks = document.querySelectorAll('.sidebar-item, .pill, .nav-link');
    allLinks.forEach(item => {
        item.addEventListener('click', () => {
            allLinks.forEach(el => el.classList.remove('active'));
            item.classList.add('active');
            const query = item.getAttribute('data-query') || item.innerText.trim();
            const finalQuery = (query === 'Home' || query === 'Popular' || query === 'Trending') ? 'Marvel' : query;
            renderMoviesToGrid(finalQuery, MOVIE_GRID);
        });
    });

    SEARCH_INPUT.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = SEARCH_INPUT.value.trim();
            if (query) renderMoviesToGrid(query, MOVIE_GRID);
        }
    });
});

async function renderMoviesToGrid(query, targetGrid) {
    if (!query) return;
    targetGrid.innerHTML = `<div class="initial-message">Fetching best movies for "${query}"...</div>`;
    
    try {
        const [res1, res2] = await Promise.all([
            fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}&page=1`),
            fetch(`https://www.omdbapi.com/?s=${encodeURIComponent(query)}&apikey=${API_KEY}&page=2`)
        ]);

        const data1 = await res1.json();
        const data2 = await res2.json();

        let allMovies = [];
        if (data1.Search) allMovies = [...allMovies, ...data1.Search];
        if (data2.Search) allMovies = [...allMovies, ...data2.Search];

        targetGrid.innerHTML = ''; 

        if (allMovies.length > 0) {
            const filteredMovies = allMovies.filter(movie => movie.Poster !== 'N/A');
            filteredMovies.forEach(movie => {
                const isWatchlisted = watchlist.some(wMovie => wMovie.imdbID === movie.imdbID);
                const movieCard = `
                    <div class="movie-card">
                        <div class="tag-ribbon"></div>
                        <div class="tag-free">Free</div>
                        <img src="${movie.Poster}" alt="${movie.Title}" onerror="this.parentElement.style.display='none';">
                        <div class="overlay">
                            <button onclick="playMovie('${movie.imdbID}')"><i class="fas fa-play"></i> Play Movie</button>
                            <button onclick="toggleWatchlist(event, '${movie.Title.replace(/'/g, "\\'")}', '${movie.Poster}', '${movie.imdbID}')">
                                <i class="${isWatchlisted ? 'fas fa-check' : 'fas fa-plus'}"></i> ${isWatchlisted ? 'In Watchlist' : 'Watchlist'}
                            </button>
                        </div>
                    </div>`;
                targetGrid.innerHTML += movieCard;
            });
        } else {
            targetGrid.innerHTML = `<p class="initial-message">No movies found for "${query}".</p>`;
        }
    } catch (error) {
        targetGrid.innerHTML = `<p class="initial-message">Error! Activation pending or Connection issue.</p>`;
    }
}

function playMovie(imdbID) {
    window.open(`details.html?id=${imdbID}`, '_blank');
}

function toggleWatchlist(event, title, poster, imdbID) {
    event.stopPropagation();
    const index = watchlist.findIndex(m => m.imdbID === imdbID);
    if (index === -1) {
        watchlist.push({ title, poster, imdbID });
    } else {
        watchlist.splice(index, 1);
    }
    localStorage.setItem('myMovieHubWatchlist', JSON.stringify(watchlist));
    updateWatchlistUI();
}

function updateWatchlistUI() {
    WATCHLIST_GRID.innerHTML = ''; 
    if (watchlist.length > 0) {
        watchlist.forEach(movie => {
            WATCHLIST_GRID.innerHTML += `
                <div class="movie-card" style="width: 150px;">
                    <img src="${movie.poster}">
                    <div class="overlay">
                        <button onclick="playMovie('${movie.imdbID}')"><i class="fas fa-play"></i></button>
                        <button onclick="toggleWatchlist(event, '', '', '${movie.imdbID}')"><i class="fas fa-trash"></i></button>
                    </div>
                </div>`;
        });
    } else {
        WATCHLIST_GRID.innerHTML = `<p class="initial-message">Watchlist empty.</p>`;
    }
}

// --- Auth Logic (Sign In / Sign Up) ---
const authModal = document.getElementById('authModal');
const signInBtn = document.querySelector('.btn-sign-in');
const closeModal = document.querySelector('.close-modal');
const authForm = document.getElementById('authForm');
const toggleAuth = document.getElementById('toggleAuth');
let isSignUp = false;

signInBtn.addEventListener('click', () => {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if(user) {
        if(confirm("Sign Out karna chahte ho?")) {
            localStorage.removeItem('currentUser');
            location.reload();
        }
    } else {
        authModal.style.display = "block";
    }
});

closeModal.onclick = () => authModal.style.display = "none";

toggleAuth.addEventListener('click', () => {
    isSignUp = !isSignUp;
    document.getElementById('modalTitle').innerText = isSignUp ? "Sign Up" : "Sign In";
    document.getElementById('authBtn').innerText = isSignUp ? "Create Account" : "Login";
    toggleAuth.innerText = isSignUp ? "Sign In karein" : "Sign Up karein";
});

authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('authEmail').value;
    const pass = document.getElementById('authPassword').value;

    if(isSignUp) {
        localStorage.setItem('userCredentials', JSON.stringify({email, pass}));
        alert("Account ban gaya! Ab login karein.");
        toggleAuth.click();
    } else {
        const storedUser = JSON.parse(localStorage.getItem('userCredentials'));
        if(storedUser && storedUser.email === email && storedUser.pass === pass) {
            localStorage.setItem('currentUser', JSON.stringify({email}));
            alert("Bhai, swagat hai!");
            location.reload();
        } else {
            alert("Email ya Password galat hai!");
        }
    }
});

function checkUserStatus() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    if(user) {
        signInBtn.innerText = "Sign Out";
        signInBtn.style.borderColor = "var(--accent-color)";
    }
}