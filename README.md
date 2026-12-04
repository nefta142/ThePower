# ThePower;

ThePower es una aplicación web musical desarrollada con **React y Vite** que permite descubrir, escuchar, publicar y gestionar canciones.

La aplicación se conecta a una API REST desarrollada con **Java y Spring Boot**, que gestiona los usuarios, las canciones, los géneros musicales, los favoritos, las colaboraciones y las reproducciones.

## Tecnologías utilizadas

### Frontend

- React
- JavaScript
- Vite
- React Router
- CSS
- Lucide React
- vite-plugin-pwa

## Funcionalidades

### Usuarios

- Registro e inicio de sesión.
- Cierre de sesión.
- Modificación de datos personales.
- Cambio de contraseña.
- Personalización del avatar.
- Eliminación de cuenta.

### Música

- Visualización de canciones disponibles.
- Búsqueda de canciones por título o artista.
- Filtrado por género musical.
- Reproducción de archivos de audio.
- Controles de reproducción, pausa y avance.
- Reproductor persistente durante la navegación.
- Publicación, edición y eliminación de canciones.

### Favoritos

- Añadir canciones a favoritos.
- Consultar canciones favoritas.
- Eliminar canciones de favoritos.
- Almacenamiento de favoritos asociado al usuario.

### Artistas

- Consulta de canciones publicadas.
- Gestión de colaboradores.
- Incorporación de artistas mediante su nombre de usuario.
- Eliminación de colaboradores.

### Reproducciones

- Registro de reproducciones de usuarios autenticados.
- Confirmación de escuchas después de 30 segundos.
- Ranking de canciones más escuchadas.
- Visualización del número de reproducciones.

### Otras funcionalidades

- Diseño responsive.
- Modo claro y oscuro.
- Aplicación web progresiva (PWA).
- Instalación desde navegadores compatibles.
- Recursos básicos disponibles sin conexión.
- Manual de usuario generado con HelpNDoc.

## Estructura del proyecto

```text
public/
├── ayuda/
├── images/
├── pwa-192x192.png
├── pwa-512x512.png
└── pwa-maskable-512x512.png

src/
├── assets/
├── components/
│   ├── AvatarUpload.css
│   ├── AvatarUpload.jsx
│   ├── BottomNav.css
│   ├── BottomNav.jsx
│   ├── ChangePasswordForm.css
│   ├── ChangePasswordForm.jsx
│   ├── DeleteAccountForm.css
│   ├── DeleteAccountForm.jsx
│   ├── FeedBack.css
│   ├── FeedBack.jsx
│   ├── GenreFilter.css
│   ├── GenreFilter.jsx
│   ├── Header.css
│   ├── Header.jsx
│   ├── MusicPlayer.css
│   ├── MusicPlayer.jsx
│   ├── MySongs.css
│   ├── MySongs.jsx
│   ├── PotectedRoute.jsx
│   ├── SearchBar.css
│   ├── SearchBar.jsx
│   ├── SearchResults.css
│   ├── SearchResults.jsx
│   ├── SongCard.css
│   ├── SongCard.jsx
│   ├── SongCollaborators.css
│   ├── SongCollaborators.jsx
│   ├── SongEditForm.css
│   ├── SongEditForm.jsx
│   ├── SongUploadForm.css
│   ├── SongUploadForm.jsx
│   ├── ThemeToggle.css
│   └── ThemeToggle.jsx
├── context/
│   └── PlayerContext.jsx
├── hooks/
│   └── useAuth.js
├── pages/
│   ├── Favorites.css
│   ├── Favorites.jsx
│   ├── Help.css
│   ├── Help.jsx
│   ├── Home.css
│   ├── Home.jsx
│   ├── Login.css
│   ├── Login.jsx
│   ├── NotFound.jsx
│   ├── Profile.css
│   ├── Profile.jsx
│   ├── Register.css
│   └── Register.jsx
├── services/
│   ├── authService.js
│   ├── collaboratorService.js
│   ├── favoriteService.js
│   ├── genreService.js
│   ├── profileService.js
│   ├── reproductionService.js
│   └── songService.js
├── styles/
│   └── global.css
├── App.jsx
└── main.jsx
```

## Requisitos para ejecutar el proyecto

Para ejecutar ThePower en un entorno de desarrollo se necesita:

- Node.js y npm.
- Un navegador web actualizado.
- La API de Spring Boot en funcionamiento.
- Una base de datos MariaDB configurada para el Backend.

## Instalación del Frontend

### 1. Descargar el proyecto

Clonar el repositorio del Frontend:

```bash
git clone https://github.com/nefta142/ThePower.git
```

Acceder a la carpeta del proyecto:

```bash
cd ThePower
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto con la siguiente configuración para desarrollo local:

```env
VITE_API_URL=http://localhost:8080
```

Esta variable indica la dirección de la API REST.

### 4. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abrir en el navegador la dirección que indique Vite, normalmente:

```text
http://localhost:5173
```

La API Java debe estar ejecutándose para utilizar las funcionalidades que necesitan el Backend.

## Compilación para producción

Generar los archivos optimizados:

```bash
npm run build
```

Los archivos de producción se generan en la carpeta `dist`.

Para comprobar la compilación:

```bash
npm run preview
```

Vite mostrará la dirección donde se puede visualizar la versión compilada, normalmente:

```text
http://localhost:4173
```

## PWA

ThePower utiliza `vite-plugin-pwa` para generar un manifiesto web y un Service Worker.

La aplicación incorpora:

- Iconos de instalación.
- Modo de visualización `standalone`.
- Caché de archivos estáticos.
- Carga básica de la interfaz sin conexión.

Las canciones, los datos de usuario y las operaciones con la API requieren conexión con el servidor.

Para comprobar la PWA se recomienda utilizar la compilación de producción mediante `npm run build` y `npm run preview`.

## Manual de usuario

ThePower incluye un manual de usuario elaborado con **HelpNDoc**, formado por diez apartados:

1. Bienvenida a ThePower.
2. Registro e inicio de sesión.
3. Explorar y buscar canciones.
4. Reproductor musical.
5. Gestionar favoritos.
6. Perfil de usuario.
7. Publicar canciones.
8. Gestionar mis canciones.
9. Lo más escuchado.
10. Preguntas frecuentes y solución de problemas.

El manual incluye tabla de contenidos, índice de palabras clave, buscador e imágenes.

Se puede consultar desde la sección **Ayuda** de la aplicación.

## Autenticación y seguridad

La autenticación se gestiona desde Spring Boot mediante sesiones HTTP y cookies.

Las operaciones protegidas utilizan mecanismos de seguridad de Spring Security, incluyendo protección CSRF.

Las funciones de favoritos, perfil y publicación de canciones requieren iniciar sesión.

**Repositorio y documentación del Backend:**

[https://github.com/nefta142/ThePower-ORM-API](https://github.com/nefta142/ThePower-ORM-API)

## Control de versiones

El desarrollo del proyecto se organiza mediante Git y GitHub.

El seguimiento de tareas y entregas se realiza mediante GitHub Projects.

## Información necesaria del backend
Toda la infamación sobre el backend la podemos encontrar en el siguiente repositorio https://github.com/nefta142/ThePower-ORM-API 
