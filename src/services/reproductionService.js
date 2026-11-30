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

    if (response.status === 401 || response.status === 403) {
        throw new Error(
            "AUTH_REQUIRED"
        );
    }

    const serverMessage =
        data?.detail ||
        data?.mensaje ||
        data?.message;

    throw new Error(
        typeof serverMessage === "string" && serverMessage.trim()
            ? serverMessage
            : "No se pudo registrar la reproducción."
    );
}

export async function startReproduction(songId) {
    const csrf = await getCsrf();

    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/reproducciones/inicio`,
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

    const data = await response.json();

    if (!data.token) {
        throw new Error(
            "El servidor no ha devuelto el token de reproducción."
        );
    }

    return data.token;
}

export async function confirmReproduction(songId, token) {
    if (!token) {
        throw new Error(
            "No existe un token de reproducción válido."
        );
    }

    const csrf = await getCsrf();

    const response = await fetch(
        `${API_URL}/api/canciones/${songId}/reproducciones/confirmar`,
        {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                [csrf.headerName]: csrf.token
            },
            body: JSON.stringify({
                token
            })
        }
    );

    if (!response.ok) {
        await handleError(response);
    }

    return true;
}

