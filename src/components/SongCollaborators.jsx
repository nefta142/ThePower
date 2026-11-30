import { useEffect, useState } from "react";
import {
    Users,
    UserRound,
    UserRoundPlus,
    Trash2,
    X,
    RefreshCw
} from "lucide-react";

import {
    getCollaborators,
    addCollaborator,
    removeCollaborator
} from "../services/collaboratorService";

import "./SongCollaborators.css";

const API_URL = import.meta.env.VITE_API_URL;

function getAvatarUrl(avatar) {
    if (!avatar) return "";

    if (
        avatar.startsWith("http://") ||
        avatar.startsWith("https://")
    ) {
        return avatar;
    }

    return `${API_URL}/${avatar.replace(/^\/+/, "")}`;
}

function SongCollaborators({
    songId,
    songTitle,
    currentUserId,
    onClose
}) {
    const [collaborators, setCollaborators] = useState([]);
    const [userName, setUserName] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [retry, setRetry] = useState(0);

    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        const loadCollaborators = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getCollaborators(songId);

                if (active) {
                    setCollaborators(data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.message ||
                        "No se pudieron cargar los colaboradores."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadCollaborators();

        return () => {
            active = false;
        };
    }, [songId, retry]);

    const handleAddCollaborator = async (event) => {
        event.preventDefault();

        const cleanUserName = userName.trim();

        if (!cleanUserName) {
            setError("Introduce el nombre de usuario del artista.");
            return;
        }

        if (cleanUserName.length > 25) {
            setError("El nombre de usuario no puede superar 25 caracteres.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await addCollaborator(songId, cleanUserName);

            const updatedCollaborators = await getCollaborators(songId);

            setCollaborators(updatedCollaborators);
            setUserName("");
            setSuccess("Colaborador añadido correctamente.");
        } catch (err) {
            setError(
                err.message || "No se pudo añadir el colaborador."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveCollaborator = async (artistId) => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await removeCollaborator(songId, artistId);

            setCollaborators((previous) =>
                previous.filter(
                    (collaborator) => collaborator.idUsuario !== artistId
                )
            );

            setDeletingId(null);

            if (Number(artistId) === Number(currentUserId)) {
                onClose?.();
                return;
            }

            setSuccess("Colaborador eliminado correctamente.");
        } catch (err) {
            setError(
                err.message || "No se pudo eliminar el colaborador."
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <section
            className="song-collaborators"
            aria-labelledby={`collaborators-title-${songId}`}
        >
            <div className="song-collaborators-header">
                <div className="song-collaborators-heading">
                    <Users aria-hidden="true" />

                    <h3 id={`collaborators-title-${songId}`}>
                        Gestionar colaboradores
                    </h3>
                </div>

                <button
                    type="button"
                    className="song-collaborators-close"
                    onClick={onClose}
                    disabled={saving}
                    aria-label="Cerrar colaboradores"
                >
                    <X aria-hidden="true" />
                </button>
            </div>

            <p className="song-collaborators-description">
                Canción: {songTitle}
            </p>

            {error && (
                <p className="song-collaborators-error" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="song-collaborators-success" role="status">
                    {success}
                </p>
            )}

            <h4>Colaboradores actuales</h4>

            {loading ? (
                <p className="song-collaborators-status">
                    Cargando colaboradores...
                </p>
            ) : (
                <>
                    <div className="song-collaborators-list">
                        {collaborators.map((collaborator) => {
                            const isCurrentUser =
                                Number(collaborator.idUsuario) ===
                                Number(currentUserId);

                            return (
                                <div
                                    className="song-collaborators-item"
                                    key={collaborator.idUsuario}
                                >
                                    <div className="song-collaborators-avatar">
                                        {collaborator.avatar ? (
                                            <img
                                                src={getAvatarUrl(
                                                    collaborator.avatar
                                                )}
                                                alt=""
                                                onError={(event) => {
                                                    event.currentTarget.style.display = "none";
                                                }}
                                            />
                                        ) : (
                                            <UserRound aria-hidden="true" />
                                        )}
                                    </div>

                                    <div className="song-collaborators-info">
                                        <span>
                                            @{collaborator.nombreUsuario}
                                        </span>

                                        {isCurrentUser && (
                                            <small>Tú</small>
                                        )}
                                    </div>

                                    {collaborators.length > 1 && (
                                        <button
                                            type="button"
                                            className="song-collaborators-delete"
                                            onClick={() =>
                                                setDeletingId(
                                                    collaborator.idUsuario
                                                )
                                            }
                                            disabled={saving}
                                            aria-label={
                                                `Eliminar a ${collaborator.nombreUsuario}`
                                            }
                                        >
                                            <Trash2 aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {deletingId !== null && (
                        <div className="song-collaborators-confirm">
                            <p>
                                ¿Seguro que quieres eliminar a este
                                colaborador de la canción?
                            </p>

                            {Number(deletingId) === Number(currentUserId) && (
                                <p>
                                    Si te eliminas, perderás el acceso
                                    a la gestión de esta canción.
                                </p>
                            )}

                            <div className="song-collaborators-confirm-actions">
                                <button
                                    type="button"
                                    className="song-collaborators-cancel"
                                    onClick={() => setDeletingId(null)}
                                    disabled={saving}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className="song-collaborators-confirm-delete"
                                    onClick={() =>
                                        handleRemoveCollaborator(deletingId)
                                    }
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Eliminando..."
                                        : "Confirmar eliminación"}
                                </button>
                            </div>
                        </div>
                    )}

                    <form
                        className="song-collaborators-form"
                        onSubmit={handleAddCollaborator}
                    >
                        <label htmlFor={`collaborator-name-${songId}`}>
                            Añadir colaborador
                        </label>

                        <input
                            id={`collaborator-name-${songId}`}
                            type="text"
                            value={userName}
                            onChange={(event) =>
                                setUserName(event.target.value)
                            }
                            placeholder="Nombre de usuario"
                            maxLength={25}
                            required
                            disabled={saving}
                        />

                        <button
                            type="submit"
                            className="song-collaborators-add"
                            disabled={saving}
                        >
                            <UserRoundPlus aria-hidden="true" />
                            {saving
                                ? "Guardando..."
                                : "Añadir colaborador"}
                        </button>
                    </form>
                </>
            )}

            {error && loading === false && (
                <button
                    type="button"
                    className="song-collaborators-retry"
                    onClick={() => setRetry((previous) => previous + 1)}
                >
                    <RefreshCw aria-hidden="true" />
                    Actualizar colaboradores
                </button>
            )}
        </section>
    );
}

export default SongCollaborators;