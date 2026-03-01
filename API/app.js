// ma clé api tmdb
var API_KEY = 'ca362202ab0f390fec1dfc6a03ab2e4a';
var BASE_URL = 'https://api.themoviedb.org/3';
var IMG_URL = 'https://image.tmdb.org/t/p/w500';

// la catégorie sélectionnée
var categorie = 'trending';

// pour la pagination
var pageCourante = 1;
var modeGenre = false;
var genresSelectionnes = '';

// liste des genres tmdb
var listeGenres = [
  { id: 28,    nom: 'Action' },
  { id: 12,    nom: 'Aventure' },
  { id: 16,    nom: 'Animation' },
  { id: 35,    nom: 'Comédie' },
  { id: 80,    nom: 'Crime' },
  { id: 99,    nom: 'Documentaire' },
  { id: 18,    nom: 'Drame' },
  { id: 10751, nom: 'Famille' },
  { id: 14,    nom: 'Fantastique' },
  { id: 36,    nom: 'Histoire' },
  { id: 27,    nom: 'Horreur' },
  { id: 10402, nom: 'Musique' },
  { id: 9648,  nom: 'Mystère' },
  { id: 10749, nom: 'Romance' },
  { id: 878,   nom: 'Science-Fiction' },
  { id: 53,    nom: 'Thriller' },
  { id: 10752, nom: 'Guerre' },
  { id: 37,    nom: 'Western' }
];

// on crée les cases à cocher dans le formulaire
function creerCheckboxes() {
  var container = document.getElementById('checkboxes');
  container.innerHTML = '';

  for (var i = 0; i < listeGenres.length; i++) {
    var genre = listeGenres[i];

    var label = document.createElement('label');
    label.htmlFor = 'genre-' + genre.id;

    var checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = 'genre-' + genre.id;
    checkbox.value = genre.id;
    checkbox.name = 'genre';

    label.appendChild(checkbox);
    label.appendChild(document.createTextNode(genre.nom));
    container.appendChild(label);
  }
}

// soumission du formulaire genres
document.getElementById('formGenres').onsubmit = function(e) {
  e.preventDefault();

  var coches = document.querySelectorAll('input[name="genre"]:checked');
  var ids = [];
  for (var i = 0; i < coches.length; i++) {
    ids.push(coches[i].value);
  }

  if (ids.length === 0) {
    alert('Veuillez sélectionner au moins un genre !');
    return;
  }

  var boutons = document.querySelectorAll('.btn-cat');
  for (var j = 0; j < boutons.length; j++) {
    boutons[j].classList.remove('active');
  }

  var nomsGenres = [];
  for (var k = 0; k < coches.length; k++) {
    nomsGenres.push(coches[k].parentElement.textContent.trim());
  }
  document.getElementById('sectionTitle').textContent = 'Genre(s) : ' + nomsGenres.join(', ');

  // on repart de la page 1
  pageCourante = 1;
  modeGenre = true;
  genresSelectionnes = ids.join(',');

  // on vide la grille avant de charger
  document.getElementById('moviesGrid').innerHTML = '';
  rechercherParGenre(genresSelectionnes, pageCourante, false);
};

// bouton reset
document.getElementById('btnReset').onclick = function() {
  var coches = document.querySelectorAll('input[name="genre"]');
  for (var i = 0; i < coches.length; i++) {
    coches[i].checked = false;
  }
  document.getElementById('sectionTitle').textContent = 'Films tendances';
  var boutons = document.querySelectorAll('.btn-cat');
  boutons[0].classList.add('active');
  categorie = 'trending';
  pageCourante = 1;
  modeGenre = false;
  genresSelectionnes = '';
  document.getElementById('moviesGrid').innerHTML = '';
  chargerFilms('trending', 1, false);
};

// recherche par genre via /discover
function rechercherParGenre(genreIds, page, ajouter) {
  var url = BASE_URL + '/discover/movie?api_key=' + API_KEY + '&language=fr-FR&with_genres=' + genreIds + '&sort_by=popularity.desc&page=' + page;

  fetch(url)
    .then(function(r) { return r.json(); })
    .then(function(data) {
      afficherFilms(data.results, ajouter);
      // cacher le bouton si plus de pages
      if (page >= data.total_pages) {
        document.getElementById('btnPlusFilms').style.display = 'none';
      } else {
        document.getElementById('btnPlusFilms').style.display = 'inline-block';
      }
    })
    .catch(function(erreur) {
      document.getElementById('moviesGrid').innerHTML = '<p style="color:red; text-align:center;">Erreur : ' + erreur.message + '</p>';
    });
}

// fonction pour charger les films
function chargerFilms(cat, page, ajouter) {
  if (!ajouter) {
    document.getElementById('moviesGrid').innerHTML = '<p style="text-align:center; color:#aaa;">Chargement...</p>';
  }

  var url = '';
  if (cat === 'trending') {
    // trending n'a pas de paramètre page classique mais on peut quand même le passer
    url = BASE_URL + '/trending/movie/week?api_key=' + API_KEY + '&language=fr-FR&page=' + page;
  } else if (cat === 'popular') {
    url = BASE_URL + '/movie/popular?api_key=' + API_KEY + '&language=fr-FR&page=' + page;
  } else if (cat === 'top_rated') {
    url = BASE_URL + '/movie/top_rated?api_key=' + API_KEY + '&language=fr-FR&page=' + page;
  } else if (cat === 'upcoming') {
    url = BASE_URL + '/movie/upcoming?api_key=' + API_KEY + '&language=fr-FR&page=' + page;
  }

  fetch(url)
    .then(function(response) {
      return response.json();
    })
    .then(function(data) {
      afficherFilms(data.results, ajouter);
      if (page >= data.total_pages) {
        document.getElementById('btnPlusFilms').style.display = 'none';
      } else {
        document.getElementById('btnPlusFilms').style.display = 'inline-block';
      }
    })
    .catch(function(erreur) {
      document.getElementById('moviesGrid').innerHTML = '<p style="color:red; text-align:center;">Erreur : ' + erreur.message + '</p>';
    });
}

// fonction pour afficher les films dans la grille
// si ajouter = true on ajoute à la suite, sinon on remplace
function afficherFilms(films, ajouter) {
  var grid = document.getElementById('moviesGrid');

  if (!ajouter) {
    grid.innerHTML = '';
  }

  if (films.length === 0 && !ajouter) {
    grid.innerHTML = '<p style="text-align:center; color:#aaa; grid-column: 1/-1;">Aucun film trouvé.</p>';
    return;
  }

  for (var i = 0; i < films.length; i++) {
    var film = films[i];
    var annee = film.release_date ? film.release_date.substring(0, 4) : '?';
    var note = film.vote_average ? film.vote_average.toFixed(1) : 'N/A';
    var poster = film.poster_path ? IMG_URL + film.poster_path : 'https://via.placeholder.com/500x750/16213e/e94560?text=No+Image';

    var card = document.createElement('div');
    card.className = 'card';

    card.innerHTML =
      '<img src="' + poster + '" alt="' + film.title + '" />' +
      '<div class="card-info">' +
        '<h3>' + film.title + '</h3>' +
        '<p>' + annee + '</p>' +
        '<p class="card-note">⭐ ' + note + ' / 10</p>' +
      '</div>';

    card.onclick = function(id) {
      return function() { ouvrirModal(id); }
    }(film.id);

    grid.appendChild(card);
  }
}

// bouton charger plus
document.getElementById('btnPlusFilms').onclick = function() {
  pageCourante = pageCourante + 1;

  if (modeGenre) {
    rechercherParGenre(genresSelectionnes, pageCourante, true);
  } else {
    chargerFilms(categorie, pageCourante, true);
  }
};

// fonction pour ouvrir la popup d'un film
function ouvrirModal(id) {
  var url = BASE_URL + '/movie/' + id + '?api_key=' + API_KEY + '&language=fr-FR';

  fetch(url)
    .then(function(r) { return r.json(); })
    .then(function(film) {
      var annee = film.release_date ? film.release_date.substring(0, 4) : '?';
      var note = film.vote_average ? film.vote_average.toFixed(1) : 'N/A';
      var duree = film.runtime ? film.runtime + ' min' : 'N/A';
      var poster = film.poster_path ? IMG_URL + film.poster_path : 'https://via.placeholder.com/500x750';

      var genres = '';
      if (film.genres && film.genres.length > 0) {
        for (var i = 0; i < film.genres.length; i++) {
          genres += film.genres[i].name;
          if (i < film.genres.length - 1) genres += ', ';
        }
      }

      document.getElementById('modalPoster').src = poster;
      document.getElementById('modalTitle').textContent = film.title;
      document.getElementById('modalDate').textContent = '📅 Année : ' + annee;
      document.getElementById('modalNote').textContent = '⭐ Note : ' + note + ' / 10';
      document.getElementById('modalDuree').textContent = '⏱ Durée : ' + duree;
      document.getElementById('modalOverview').textContent = film.overview || 'Pas de description disponible.';
      document.getElementById('modalGenres').textContent = genres ? '🎭 Genres : ' + genres : '';

      document.getElementById('modal').style.display = 'block';
    });
}

// fermer la popup
document.getElementById('closeModal').onclick = function() {
  document.getElementById('modal').style.display = 'none';
};

document.getElementById('modal').onclick = function(e) {
  if (e.target === this) {
    this.style.display = 'none';
  }
};

// les boutons de catégorie
var boutons = document.querySelectorAll('.btn-cat');
for (var i = 0; i < boutons.length; i++) {
  boutons[i].onclick = function() {
    for (var j = 0; j < boutons.length; j++) {
      boutons[j].classList.remove('active');
    }
    this.classList.add('active');
    categorie = this.dataset.category;

    // reset pagination et mode genre
    pageCourante = 1;
    modeGenre = false;
    genresSelectionnes = '';

    var coches = document.querySelectorAll('input[name="genre"]');
    for (var k = 0; k < coches.length; k++) {
      coches[k].checked = false;
    }

    var titres = {
      trending: 'Films tendances',
      popular: 'Films populaires',
      top_rated: 'Mieux notés',
      upcoming: 'À venir'
    };
    document.getElementById('sectionTitle').textContent = titres[categorie];

    document.getElementById('moviesGrid').innerHTML = '';
    chargerFilms(categorie, 1, false);
  };
}

// on lance au démarrage
creerCheckboxes();
chargerFilms('trending', 1, false);
