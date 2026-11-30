const API_URL = import.meta.env.VITE_API_URL;

async function getCsrf() {
    const response = await fetch(
        `${API_URL}/api/usuarios/csrf`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    if (!response.ok) {
        throw new Error("No se pudo obtener el token de seguridad.");
    }

    return response.json();
}

async function handleError(response) {
    const data = await response.json().catch(() => null);

    if (response.status === 401) {
        throw new Error("Debes iniciar sesión para gestionar favoritos.");
    }

    if (response.status === 403) {
        throw new Error(
            "No tienes permisos para realizar esta operación."
        );
    }

    if (response.status === 404) {
        throw new Error("La canción solicitada no existe.");
    }

    throw new Error(
        data?.detail ||
        data?.mensaje ||
        data?.message ||
        "Se produjo un error al gestionar favoritos."
    );
}

export async function getFavorites() {
    const response = await fetch(
        `${API_URL}/api/usuarios/me/favoritos`,
        {
            method: "GET",
            credentials: "include"
        }
    );

    if (!response.ok) {
        await handleError(response);
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
        throw new Error("La respuesta de favoritos no es válida.");
    }

    return data;
}

export async function addFavorite(songId) {
    const csrf = await getCsrf();

    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/favorito`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                [csrf.headerName]: csrf.token
            }
        }
    );

    if (!response.ok) {
        await handleError(response);
    }
    return true;
}

export async function removeFavorite(songId) {
    const csrf = await getCsrf();

    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/favorito`,
        {
            method: "DELETE",
            credentials: "include",
            headers: {
                [csrf.headerName]: csrf.token
            }
        }
    );

    if (!response.ok) {
        await handleError(response);
    }

    return true;
}
