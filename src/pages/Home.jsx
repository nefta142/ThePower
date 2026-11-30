
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import Header from "../components/Header";
import SongCard from "../components/SongCard";
import FeedBack from "../components/FeedBack";
import SearchBar from "../components/SearchBar";
import GenreFilter from "../components/GenreFilter";

import { getSongs, getMostPlayedSongs } from "../services/songService";
import { getGenres } from "../services/genreService";
import {
    getFavorites,
    addFavorite,
    removeFavorite
} from "../services/favoriteService";

import "./Home.css";

function Home() {
    const location = useLocation();
    const navigate = useNavigate();

    const [message, setMessage] = useState(
        () => location.state?.message || ""
    );


    const [songs, setSongs] = useState([]);
    const [loadingSongs, setLoadingSongs] = useState(true);
    const [songsError, setSongsError] = useState("");
    const [songsRetry, setSongsRetry] = useState(0);

    const [popularSongs, setPopularSongs] = useState([]);
    const [loadingPopular, setLoadingPopular] = useState(true);
    const [popularError, setPopularError] = useState("");
    const [popularRetry, setPopularRetry] = useState(0);

    const [genres, setGenres] = useState([]);
    const [loadingGenres, setLoadingGenres] = useState(true);
    const [genresError, setGenresError] = useState("");
    const [genresRetry, setGenresRetry] = useState(0);

    const [searchText, setSearchText] = useState("");
    const [selectedGenre, setSelectedGenre] = useState("");
    const [filterMessage, setFilterMessage] = useState("");

    const [favoriteIds, setFavoriteIds] = useState([]);
    const [favoritesLoading, setFavoritesLoading] = useState([]);
    const [favoritesAuthenticated, setFavoritesAuthenticated] = useState(false);
    const [favoriteError, setFavoriteError] = useState("");

    const closeMessage = () => {
        setMessage("");
        navigate("/", {
            replace: true,
            state: null
        });
    };


    useEffect(() => {
        let active = true;

        const loadGenres = async () => {
            try {
                setLoadingGenres(true);
                setGenresError("");

                const data = await getGenres();

                if (active) {
                    setGenres(data);
                }
            } catch (error) {
                if (active) {
                    setGenresError(
                        error.message || "No se pudieron cargar los géneros."
                    );
                    setGenres([]);
                }
            } finally {
                if (active) {
                    setLoadingGenres(false);
                }
            }
        };

        loadGenres();

        return () => {
            active = false;
        };
    }, [genresRetry]);

    useEffect(() => {
        let active = true;

        const loadSongs = async () => {
            try {
                setLoadingSongs(true);
                setSongsError("");

                const data = await getSongs(
                    searchText,
                    selectedGenre
                );

                if (active) {
                    setSongs(data);
                }
            } catch (error) {
                if (active) {
                    setSongsError(
                        error.message || "No se pudieron cargar las canciones."
                    );
                    setSongs([]);
                }
            } finally {
                if (active) {
                    setLoadingSongs(false);
                }
            }
        };

        loadSongs();

        return () => {
            active = false;
        };
    }, [searchText, selectedGenre, songsRetry]);

    useEffect(() => {
        let active = true;

        const loadPopularSongs = async () => {
            try {
                setLoadingPopular(true);
                setPopularError("");

                const data = await getMostPlayedSongs();

                if (active) {
                    setPopularSongs(data);
                }
            } catch (error) {
                if (active) {
                    setPopularError(
                        error.message ||
                        "No se pudieron cargar las canciones más escuchadas."
                    );
                    setPopularSongs([]);
                }
            } finally {
                if (active) {
                    setLoadingPopular(false);
                }
            }
        };

        loadPopularSongs();

        return () => {
            active = false;
        };
    }, [popularRetry]);

    const activeGenre = genres.find(
        (genre) => String(genre.idGenero) === selectedGenre
    );

    const hasActiveFilters = Boolean(searchText || selectedGenre);


    const handleSearch = (text) => {
        setSearchText(text);
        setFilterMessage(`Búsqueda aplicada: "${text}".`);
    };

    const handleClearSearch = () => {
        setSearchText("");
        setFilterMessage("Filtro de búsqueda eliminado.");
    };

    const handleGenreChange = (genreId) => {
        setSelectedGenre(genreId);

        if (!genreId) {
            setFilterMessage("Filtro de género eliminado.");
            return;
        }

        const genre = genres.find(
            (item) => String(item.idGenero) === String(genreId)
        );

        setFilterMessage(
            `Filtro de género aplicado: ${genre?.tipo || "Seleccionado"}.`
        );
    };

    const clearAllFilters = () => {
        setSearchText("");
        setSelectedGenre("");
        setFilterMessage("Todos los filtros se han eliminado.");
    };

    useEffect(() => {
        let active = true;
        const loadFavorites = async () => {
            try {
                const favorites = await getFavorites();
                if (active) {
                    setFavoriteIds(
                        favorites.map((song) => song.idCancion)
                    );
                    setFavoritesAuthenticated(true);
                    setFavoriteError("");
                }
            } catch (error) {
                if (!active) return;
                setFavoriteIds([]);
                setFavoritesAuthenticated(false);
                const isAuthenticationError =
                    error.message.includes("Debes iniciar sesión") ||
                    error.message.includes(
                        "No tienes permisos para realizar esta operación."
                    );
                if (isAuthenticationError) {
                    setFavoriteError("");
                } else {
                    setFavoriteError(
                        error.message ||
                        "No se pudieron cargar los favoritos."
                    );
                }
            }
        };
        loadFavorites();
        return () => {
            active = false;
        };
    }, []);


    const handleToggleFavorite = async (songId) => {
        if (!favoritesAuthenticated) {
            navigate("/login");
            return;
        }
        if (favoritesLoading.includes(songId)) {
            return;
        }
        const isFavorite = favoriteIds.includes(songId);
        setFavoriteError("");
        setFavoritesLoading((previous) => [
            ...previous,
            songId
        ]);
        try {
            if (isFavorite) {
                await removeFavorite(songId);
                setFavoriteIds((previous) =>
                    previous.filter((id) => id !== songId)
                );
            } else {
                await addFavorite(songId);
                setFavoriteIds((previous) => [
                    ...previous,
                    songId
                ]);
            }
        } catch (error) {
            setFavoriteError(
                error.message ||
                "No se pudo actualizar la canción favorita."
            );
        } finally {
            setFavoritesLoading((previous) =>
                previous.filter((id) => id !== songId)
            );
        }
    };

    return (
        <main className="home">
            <Header />

            <FeedBack
                message={message}
                onClose={closeMessage}
            />

            <section
                className="home-welcome"
                aria-labelledby="home-title"
            >
                <h1 id="home-title">
                    Descubre tu música
                </h1>

                <p>
                    Escucha tus canciones favoritas en The Power.
                </p>
            </section>


            <SearchBar
                searchText={searchText}
                onSearch={handleSearch}
                onClear={handleClearSearch}
            />

            <GenreFilter
                genres={genres}
                selectedGenre={selectedGenre}
                onGenreChange={handleGenreChange}
                disabled={loadingGenres || Boolean(genresError)}
            />

            {loadingGenres && (
                <p className="search-loading" role="status">
                    Cargando géneros...
                </p>
            )}


            {genresError && (
                <div
                    className="search-error-container"
                    role="alert"
                >
                    <p className="search-filter-error">
                        {genresError}
                    </p>

                    <button
                        type="button"
                        className="search-retry-button"
                        onClick={() => setGenresRetry((previous) => previous + 1)}
                        disabled={loadingGenres}
                    >
                        Reintentar géneros
                    </button>
                </div>
            )}


            {hasActiveFilters && (
                <section
                    className="active-filters"
                    aria-label="Filtros activos"
                >
                    <h2>Filtros aplicados</h2>

                    <div className="active-filters-list">
                        {searchText && (
                            <button
                                type="button"
                                className="active-filter"
                                onClick={handleClearSearch}
                                aria-label={`Eliminar búsqueda ${searchText}`}
                            >
                                Texto: {searchText} ×
                            </button>
                        )}

                        {selectedGenre && (
                            <button
                                type="button"
                                className="active-filter"
                                onClick={() => handleGenreChange("")}
                                aria-label="Eliminar filtro de género"
                            >
                                Género: {activeGenre?.tipo || selectedGenre} ×
                            </button>
                        )}

                        <button
                            type="button"
                            className="clear-all-filters"
                            onClick={clearAllFilters}                        >
                            Limpiar todos
                        </button>
                    </div>
                </section>
            )}

            <div
                className="filter-feedback"
                role="status"
                aria-live="polite"
                aria-atomic="true"
            >
                {filterMessage}
            </div>

            {favoriteError && (
                <p className="search-filter-error" role="alert">
                    {favoriteError}
                </p>
            )}

            <section
                className="home-section"
                aria-labelledby="recommended-title"
            >
                <h2 id="recommended-title">
                    {hasActiveFilters
                        ? "Resultados de búsqueda"
                        : "Canciones disponibles"}
                </h2>

                {loadingSongs && (
                    <p className="search-loading" role="status">
                        {hasActiveFilters
                            ? "Aplicando filtros..."
                            : "Cargando canciones..."}
                    </p>
                )}

                {songsError && (
                    <div className="search-error-container" role="alert">
                        <p className="search-filter-error">
                            {songsError}
                        </p>

                        <button
                            type="button"
                            className="search-retry-button"
                            onClick={() => setSongsRetry((previous) => previous + 1)}
                            disabled={loadingSongs}
                        >
                            Reintentar
                        </button>
                    </div>
                )}

                {!loadingSongs && !songsError && (
                    <>
                        <p
                            className="search-results-count"
                            role="status"
                        >
                            {songs.length}{" "}
                            {songs.length === 1
                                ? "canción encontrada"
                                : "canciones encontradas"}
                        </p>

                        {songs.length === 0 ? (
                            <p className="search-empty">
                                {hasActiveFilters
                                    ? "No se encontraron canciones con los filtros seleccionados."
                                    : "Todavía no hay canciones disponibles."}
                            </p>
                        ) : (
                            <div className="songs-grid">
                                {songs.map((song) => (
                                    <SongCard
                                        key={song.idCancion}
                                        id={song.idCancion}
                                        title={song.titulo}
                                        genre={song.genero}
                                        image={song.imagen}
                                        audio={song.audio}
                                        songs={songs}
                                        showFavorite={true}
                                        isFavorite={favoriteIds.includes(song.idCancion)}
                                        favoriteLoading={favoritesLoading.includes(
                                            song.idCancion
                                        )}
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}
            </section>

            <section
                className="home-section"
                aria-labelledby="popular-title"
            >
                <h2 id="popular-title">
                    Lo más escuchado
                </h2>

                {loadingPopular && (
                    <p className="search-loading" role="status">
                        Cargando canciones más escuchadas...
                    </p>
                )}

                {popularError && (
                    <div
                        className="search-error-container"
                        role="alert"
                    >
                        <p className="search-filter-error">
                            {popularError}
                        </p>

                        <button
                            type="button"
                            className="search-retry-button"
                            onClick={() =>
                                setPopularRetry((previous) => previous + 1)
                            }
                            disabled={loadingPopular}
                        >
                            Reintentar
                        </button>
                    </div>
                )}

                {!loadingPopular && !popularError && (
                    popularSongs.length === 0 ? (
                        <p className="search-empty">
                            Todavía no hay canciones con reproducciones registradas.
                        </p>
                    ) : (
                        <div className="songs-grid">
                            {popularSongs.map((song) => (
                                <SongCard
                                    key={song.idCancion}
                                    id={song.idCancion}
                                    title={song.titulo}
                                    genre={song.genero}
                                    image={song.imagen}
                                    audio={song.audio}
                                    songs={popularSongs}
                                    reproductions={song.reproducciones}
                                    showFavorite={true}
                                    isFavorite={favoriteIds.includes(
                                        song.idCancion
                                    )}
                                    favoriteLoading={favoritesLoading.includes(
                                        song.idCancion
                                    )}
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            ))}
                        </div>
                    )
                )}
            </section>

        </main>
    );
}

export default Home;
