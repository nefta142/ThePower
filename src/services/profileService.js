const API_URL = import.meta.env.VITE_API_URL;

async function getCsrf() {
    const response = await fetch(
        `${API_URL}/api/usuarios/csrf`, {
        method: "GET",
        credentials: "include"
    }
    );

    if (!response.ok) {
        throw new Error("No se pudo obtener el token de seguridad.");
    }
    return response.json();
}

export async function updateProfile(profileData) {
    try {
        const csrf = await getCsrf();
        const response = await fetch(
            `${API_URL}/api/usuarios/me`, {
            method: "PUT",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                [csrf.headerName]: csrf.token
            },
            body: JSON.stringify({
                nombreUsuario: profileData.userName.trim(),
                email: profileData.email.trim(),
                nombre: profileData.name.trim(),
                apellido1: profileData.lastName1.trim(),
                apellido2: profileData.lastName2.trim()
            })
        }
        );
        if (!response.ok) {
            let errorMessage = "No se pudo actualizar el perfil.";

            const data = await response.json().catch(() => null);

            if (typeof data?.message === "string") {
                errorMessage = data.message;
            } else if (typeof data?.mensaje === "string") {
                errorMessage = data.mensaje;
            }

            throw new Error(errorMessage);
        }

        return await response.json();
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "No se puede conectar con el servidor Java.",
                { cause: error }
            );
        }

        throw error;
    }

}


export async function changePassword(passwordData) {
    try {
        const csrf = await getCsrf();

        const response = await fetch(
            `${API_URL}/api/usuarios/me/contrasena`,
            {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    [csrf.headerName]: csrf.token
                },
                body: JSON.stringify({
                    contrasenaActual: passwordData.currentPassword,
                    contrasenaNueva: passwordData.newPassword
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);

            let errorMessage = "No se pudo cambiar la contraseña.";

            if (response.status === 401) {
                errorMessage = "Debes iniciar sesión nuevamente.";
            } else if (typeof errorData?.message === "string") {
                errorMessage = errorData.message;
            } else if (typeof errorData?.mensaje === "string") {
                errorMessage = errorData.mensaje;
            } else if (typeof errorData?.detail === "string") {
                errorMessage = errorData.detail;
            } else if (response.status === 403) {
                errorMessage =
                    "No se pudo autorizar el cambio de contraseña.";
            }

            throw new Error(errorMessage);
        }

        return await response.json();

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "No se puede conectar con el servidor Java.",
                { cause: error }
            );
        }

        throw error;
    }
}

export async function deleteAccount(password) {
    try {
        const csrf = await getCsrf();

        const response = await fetch(
            `${API_URL}/api/usuarios/me`,
            {
                method: "DELETE",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    [csrf.headerName]: csrf.token
                },
                body: JSON.stringify({
                    contrasena: password
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);

            let errorMessage = "No se pudo eliminar la cuenta.";

            if (response.status === 401) {
                errorMessage = "Debes iniciar sesión nuevamente.";
            } else if (response.status === 409) {
                errorMessage =
                    "No se puede eliminar la cuenta porque tiene contenido asociado.";
            } else if (typeof errorData?.message === "string") {
                errorMessage = errorData.message;
            } else if (typeof errorData?.mensaje === "string") {
                errorMessage = errorData.mensaje;
            } else if (typeof errorData?.detail === "string") {
                errorMessage = errorData.detail;
            } else if (response.status === 403) {
                errorMessage =
                    "No se pudo autorizar la eliminación de la cuenta.";
            }

            throw new Error(errorMessage);
        }

        return true;

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "No se puede conectar con el servidor Java.",
                { cause: error }
            );
        }

        throw error;
    }
}

export async function updateAvatar(image) {
    if (!(image instanceof File)) {
        throw new Error("Selecciona una imagen válida.");
    }

    if (!image.type.startsWith("image/")) {
        throw new Error("El archivo seleccionado debe ser una imagen.");
    }

    try {
        const csrf = await getCsrf();

        const formData = new FormData();
        formData.append("imagen", image);

        const response = await fetch(
            `${API_URL}/api/usuarios/me/avatar`,
            {
                method: "POST",
                credentials: "include",
                headers: {
                    [csrf.headerName]: csrf.token
                },
                body: formData
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => null);

            let errorMessage = "No se pudo actualizar el avatar.";

            if (response.status === 401) {
                errorMessage = "Debes iniciar sesión nuevamente.";
            } else if (typeof errorData?.message === "string") {
                errorMessage = errorData.message;
            } else if (typeof errorData?.mensaje === "string") {
                errorMessage = errorData.mensaje;
            } else if (typeof errorData?.detail === "string") {
                errorMessage = errorData.detail;
            } else if (response.status === 413) {
                errorMessage = "La imagen supera el tamaño permitido.";
            } else if (response.status === 403) {
                errorMessage = "No tienes permisos para modificar el avatar.";
            }

            throw new Error(errorMessage);
        }

        const data = await response.json();

        if (!data.avatar) {
            throw new Error(
                "El servidor no ha devuelto la ruta del avatar."
            );
        }

        return data.avatar;

    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                "No se puede conectar con el servidor Java.",
                { cause: error }
            );
        }

        throw error;
    }
}