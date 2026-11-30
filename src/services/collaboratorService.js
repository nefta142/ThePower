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
        throw new Error(
            "No se pudo obtener el token de seguridad."
        );
    }

    return response.json();
}

async function handleError(response) {
    const data = await response.json().catch(() => null);

    if (response.status === 401) {
        throw new Error("Debes iniciar sesión.");
    }

    if (response.status === 403) {
        throw new Error(
            "No tienes permisos para gestionar los colaboradores de esta canción."
        );
    }

    const serverMessage =
        data?.detail ||
        data?.mensaje ||
        data?.message;

    if (
        typeof serverMessage === "string" &&
        serverMessage.trim()
    ) {
        throw new Error(serverMessage);
    }

    if (response.status === 404) {
        throw new Error(
            "La canción o el artista solicitado no existe."
        );
    }

    if (response.status === 409) {
        throw new Error(
            "El artista ya participa en la canción o no puede eliminarse."
        );
    }

    throw new Error(
        "Se produjo un error al gestionar los colaboradores."
    );
}

export async function getCollaborators(songId) {
    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/colaboradores`,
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
        throw new Error(
            "La respuesta de colaboradores no es válida."
        );
    }

    return data;
}

export async function addCollaborator(songId, userName) {
    const cleanUserName = userName.trim();

    if (!cleanUserName) {
        throw new Error(
            "Introduce el nombre de usuario del artista."
        );
    }

    if (cleanUserName.length > 25) {
        throw new Error(
            "El nombre de usuario no puede superar 25 caracteres."
        );
    }

    const csrf = await getCsrf();

    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/colaboradores`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                [csrf.headerName]: csrf.token
            },
            body: JSON.stringify({
                nombreUsuario: cleanUserName
            })
        }
    );

    if (!response.ok) {
        await handleError(response);
    }

    return true;
}

export async function removeCollaborator(songId, artistId) {
    const csrf = await getCsrf();

    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/colaboradores/${artistId}`,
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