const movies = [
  { id: 301, title: "Inception", genre: ["Sci-Fi", "Thriller"], year: 2010, duration: 148,
    reviews: [{ user: "Ali", stars: 5 }, { user: "Sara", stars: 4 }] },
  { id: 302, title: "Coco", genre: ["Animation", "Family"], year: 2017, duration: 105,
    reviews: [{ user: "Hira", stars: 5 }, { user: "Omar", stars: 5 }, { user: "Ali", stars: 4 }] },
  { id: 303, title: "Interstellar", genre: ["Sci-Fi", "Drama"], year: 2014, duration: 169,
    reviews: [{ user: "Sara", stars: 5 }] },
  { id: 304, title: "The Room", genre: ["Drama"], year: 2003, duration: 99,
    reviews: [{ user: "Omar", stars: 1 }, { user: "Ali", stars: 2 }] },
  { id: 305, title: "Up", genre: ["Animation", "Family", "Adventure"], year: 2009, duration: 96,
    reviews: [] },
  { id: 306, title: "Dune", genre: ["Sci-Fi", "Adventure"], year: 2021, duration: 155,
    reviews: [{ user: "Hira", stars: 4 }, { user: "Sara", stars: 3 }] }
];

// 1. Average stars, 1 decimal tak. Koi review na ho to 0 (0 se divide na ho)
function getAverageRating(movie) {
  if (movie.reviews.length === 0) return 0;
  const total = movie.reviews.reduce((sum, r) => sum + r.stars, 0);
  return Math.round((total / movie.reviews.length) * 10) / 10;
}

// 2. Title mein text dhoondo, capital/small ka farq na ho
function searchByTitle(movies, text) {
  const query = text.toLowerCase();
  return movies.filter(m => m.title.toLowerCase().includes(query)).map(m => m.title);
}

// 3. Jis movie ke genre array mein yeh genre ho
function getMoviesByGenre(movies, genre) {
  return movies.filter(m => m.genre.includes(genre)).map(m => m.title);
}

// 4. Har genre kitni movies mein aaya
function countGenres(movies) {
  return movies.reduce((count, m) => {
    m.genre.forEach(g => {
      count[g] = (count[g] || 0) + 1;
    });
    return count;
  }, {});
}

// 5. Sab se zyada average rating wali movie ka title
function getBestMovie(movies) {
  return movies.reduce((best, m) =>
    getAverageRating(m) > getAverageRating(best) ? m : best
  ).title;
}

// 6. Purani se nayi — naya array, original same rahe
function sortByYear(movies) {
  return [...movies].sort((a, b) => a.year - b.year);
}

// 7. Ek user ne kis movie ko kitne stars diye
function getReviewsByUser(movies, user) {
  return movies
    .filter(m => m.reviews.some(r => r.user === user))
    .map(m => ({
      title: m.title,
      stars: m.reviews.find(r => r.user === user).stars
    }));
}

// 8. Minutes ko "2h 28m" format mein
function formatDuration(movie) {
  const hours = Math.floor(movie.duration / 60);
  const minutes = movie.duration % 60;
  return `${hours}h ${minutes}m`;
}

// 9. Pagination: page 1 se shuru, har page par perPage movies
function paginate(movies, page, perPage) {
  const start = (page - 1) * perPage;
  return movies.slice(start, start + perPage).map(m => m.title);
}

// 10. Review add karo; user pehle review kar chuka ho to uske stars update karo.
//     Original movie aur uska reviews array change na hon.
function addReview(movie, user, stars) {
  const alreadyReviewed = movie.reviews.some(r => r.user === user);
  const reviews = alreadyReviewed
    ? movie.reviews.map(r => (r.user === user ? { ...r, stars } : r))
    : [...movie.reviews, { user, stars }];
  return { ...movie, reviews };
}

// ---------- Test ----------
console.log("getAverageRating:", movies.map(m => `${m.title}: ${getAverageRating(m)}`));
console.log("searchByTitle('IN'):", searchByTitle(movies, "IN"));
console.log("getMoviesByGenre(Sci-Fi):", getMoviesByGenre(movies, "Sci-Fi"));
console.log("countGenres:", countGenres(movies));
console.log("getBestMovie:", getBestMovie(movies));
console.log("sortByYear:", sortByYear(movies).map(m => `${m.year} ${m.title}`));
console.log("original unchanged:", movies.map(m => m.id));
console.log("getReviewsByUser(Ali):", getReviewsByUser(movies, "Ali"));
console.log("formatDuration:", movies.map(m => `${m.title}: ${formatDuration(m)}`));
console.log("paginate(page 2, 2 per page):", paginate(movies, 2, 2));
console.log("paginate(page 4, 2 per page):", paginate(movies, 4, 2));

const added = addReview(movies[4], "Ali", 5);
console.log("addReview(Up, Ali, 5):", added.reviews, "original:", movies[4].reviews);
const changed = addReview(movies[0], "Sara", 2);
console.log("addReview(Inception, Sara, 2):", changed.reviews);
console.log("original unchanged:", movies[0].reviews);
