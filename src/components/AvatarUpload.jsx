import { useEffect, useState } from "react";
import { Camera, Save, UserRound, X } from "lucide-react";

import { updateAvatar } from "../services/profileService";

import "./AvatarUpload.css";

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

function AvatarUpload({ avatar, userName, onAvatarUpdated }) {
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [imageError, setImageError] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        if (!selectedImage) {
            setPreviewUrl("");
            return;
        }

        const url = URL.createObjectURL(selectedImage);
        setPreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [selectedImage]);

    const handleImageChange = (event) => {
        const file = event.target.files?.[0] || null;

        setError("");
        setSuccess("");

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Selecciona un archivo de imagen válido.");
            event.target.value = "";
            return;
        }

        setSelectedImage(file);
        setImageError(false);
    };

    const handleCancel = () => {
        setSelectedImage(null);
        setError("");
        setSuccess("");
    };

    const handleSave = async () => {
        if (!selectedImage || loading) return;

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const newAvatar = await updateAvatar(selectedImage);

            setSelectedImage(null);
            setImageError(false);
            setSuccess("El avatar se ha actualizado correctamente.");

            onAvatarUpdated?.(newAvatar);
        } catch (err) {
            setError(
                err.message || "No se pudo actualizar el avatar."
            );
        } finally {
            setLoading(false);
        }
    };

    const avatarUrl = previewUrl || getAvatarUrl(avatar);

    return (
        <section
            className="avatar-upload-section"
            aria-labelledby="avatar-upload-title"
        >
            <h2 id="avatar-upload-title">
                Imagen de perfil
            </h2>

            <div className="avatar-upload-content">
                <div className="avatar-upload-preview">
                    {avatarUrl && !imageError ? (
                        <img
                            src={avatarUrl}
                            alt={`Avatar de ${userName || "usuario"}`}
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <UserRound aria-hidden="true" />
                    )}
                </div>

                <div className="avatar-upload-controls">
                    <p className="avatar-upload-description">
                        Personaliza tu perfil con una imagen.
                    </p>

                    <label
                        className="avatar-upload-select"
                        htmlFor="avatar-upload-input"
                    >
                        <Camera aria-hidden="true" />
                        Seleccionar imagen
                    </label>

                    <input
                        id="avatar-upload-input"
                        className="avatar-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={loading}
                    />

                    {selectedImage && (
                        <p className="avatar-upload-file">
                            {selectedImage.name}
                        </p>
                    )}
                </div>
            </div>

            {error && (
                <p className="avatar-upload-error" role="alert">
                    {error}
                </p>
            )}

            {success && (
                <p className="avatar-upload-success" role="status">
                    {success}
                </p>
            )}

            {selectedImage && (
                <div className="avatar-upload-actions">
                    <button
                        type="button"
                        className="avatar-upload-cancel"
                        onClick={handleCancel}
                        disabled={loading}
                    >
                        <X aria-hidden="true" />
                        Cancelar
                    </button>

                    <button
                        type="button"
                        className="avatar-upload-save"
                        onClick={handleSave}
                        disabled={loading}
                    >
                        <Save aria-hidden="true" />
                        {loading ? "Guardando..." : "Guardar avatar"}
                    </button>
                </div>
            )}
        </section>
    );
}

export default AvatarUpload;