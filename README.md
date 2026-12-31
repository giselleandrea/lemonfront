# Lemonfront

Interfaz web en React para registrar y administrar eventos. Es el frontend de [Lemon App](https://github.com/giselleandrea/lemon-app) y consume la API [lemonevent](https://github.com/giselleandrea/lemonevent).

**Tecnologías:** React 18, React Router 6, Axios, Create React App, Jest y Testing Library.

## Pantallas

| Ruta | Pantalla | Qué permite |
|---|---|---|
| `/` | Inicio de sesión | Entrar con email y contraseña |
| `/signup` | Registro | Crear una cuenta |
| `/profile` | Tus eventos | Ver, editar y eliminar los eventos propios, y cerrar sesión |
| `/create-event` | Crear evento | Registrar nombre, descripción, fecha, ubicación y capacidad |
| `/edit-event/:eventId` | Editar evento | Modificar un evento existente |

Los errores de la API se muestran en cada formulario. Si la API rechaza el token porque falta o venció, la aplicación vuelve al inicio de sesión.

## Instalación

La forma más rápida es levantar todo el proyecto con Docker Compose desde [lemon-app](https://github.com/giselleandrea/lemon-app). Para ejecutar solo la interfaz necesitas Node.js 20 y la API en marcha:

```bash
npm ci
npm start
```

Se abre en <http://localhost:3001>. En Windows, usa WSL: el comando `start` define el puerto con la sintaxis de Linux y macOS.

### Configuración

| Variable | Valor por defecto | Uso |
|---|---|---|
| `REACT_APP_API_URL` | `http://localhost:3000` | Dirección de la API |

Para cambiarla, copia `.env.example` como `.env` y reinicia `npm start`. La API debe aceptar el origen de la interfaz en su variable `FRONTEND_URL`.

## Comandos

| Comando | Uso |
|---|---|
| `npm start` | Servidor de desarrollo |
| `npm test` | Tests |
| `npm run build` | Versión optimizada en `build/` |

## Organización del código

| Ubicación | Responsabilidad |
|---|---|
| `src/App.js` | Rutas de la aplicación |
| `src/components` | Pantallas y formularios. `EventForm` se comparte entre crear y editar |
| `src/utils/axiosConfig.js` | Cliente HTTP: agrega el token y detecta la sesión vencida |
| `src/utils/getErrors.js` | Obtiene el mensaje que se muestra cuando falla una petición |

## Autoría

**Giselle Quiceno** — [github.com/giselleandrea](https://github.com/giselleandrea)

## Licencia

[MIT](LICENSE)
