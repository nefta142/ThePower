import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, RefreshCw } from "lucide-react";

import Header from "../components/Header";
import SongCard from "../components/SongCard";

import {
    getFavorites,
    removeFavorite
} from "../services/favoriteService";

import "./Favorites.css";

function Favorites() {
    const [songs, setSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [favoriteLoading, setFavoriteLoading] = useState([]);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;

        const loadFavorites = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getFavorites();

                if (active) {
                    setSongs(data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.message ||
                        "No se pudieron cargar tus favoritos."
                    );
                    setSongs([]);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadFavorites();

        return () => {
            active = false;
        };
    }, [retry]);

    const handleRemoveFavorite = async (songId) => {
        if (favoriteLoading.includes(songId)) {
            return;
        }

        setError("");
        setFavoriteLoading((previous) => [
            ...previous,
            songId
        ]);

        try {
            await removeFavorite(songId);

            setSongs((previous) =>
                previous.filter(
                    (song) => song.idCancion !== songId
                )
            );
        } catch (err) {
            setError(
                err.message ||
                "No se pudo quitar la canción de favoritos."
            );
        } finally {
            setFavoriteLoading((previous) =>
                previous.filter((id) => id !== songId)
            );
        }
    };

    return (
        <main className="favorites-page">
            <Header />

            <section
                className="favorites-section"
                aria-labelledby="favorites-title"
            >
                <div className="favorites-heading">
                    <div className="favorites-heading-title">
                        <Heart aria-hidden="true" />

                        <h1 id="favorites-title">
                            Mis favoritos
                        </h1>
                    </div>

                    {!loading && !error && (
                        <span className="favorites-count">
                            {songs.length}{" "}
                            {songs.length === 1
                                ? "canción"
                                : "canciones"}
                        </span>
                    )}
                </div>

                <p className="favorites-description">
                    Escucha las canciones que has guardado.
                </p>

                {loading && (
                    <p className="favorites-status" role="status">
                        Cargando tus canciones favoritas...
                    </p>
                )}

                {error && (
                    <div className="favorites-error" role="alert">
                        <p>{error}</p>

                        <div className="favorites-error-actions">
                            <button
                                type="button"
                                onClick={() =>
                                    setRetry((previous) => previous + 1)
                                }
                            >
                                <RefreshCw aria-hidden="true" />
                                Reintentar
                            </button>

                            <Link to="/login">
                                Iniciar sesión
                            </Link>
                        </div>
                    </div>
                )}

                {!loading && !error && songs.length === 0 && (
                    <div className="favorites-empty">
                        <Heart aria-hidden="true" />

                        <h2>No tienes canciones favoritas</h2>

                        <p>
                            Explora las canciones disponibles y pulsa
                            el corazón para guardarlas aquí.
                        </p>

                        <Link to="/">
                            Explorar canciones
                        </Link>
                    </div>
                )}

                {!loading && songs.length > 0 && (
                    <div className="favorites-grid">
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
                                isFavorite={true}
                                favoriteLoading={favoriteLoading.includes(
                                    song.idCancion
                                )}
                                onToggleFavorite={handleRemoveFavorite}
                            />
                        ))}
                    </div>
                )}
            </section>
        </main>
    );
}

export default Favorites;