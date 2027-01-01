# VenueDay Web

Interfaz web en React para registrar y administrar eventos. Es el frontend de [VenueDay](https://github.com/giselleandrea/venueday) y consume la API [venueday-api](https://github.com/giselleandrea/venueday-api).

**Tecnologías:** React 18, React Router 6, Axios, Create React App, Jest y Testing Library.

## Pantallas

| Ruta | Pantalla | Qué permite |
|---|---|---|
| `/` | Inicio de sesión | Entrar con email y contraseña |
| `/signup` | Registro | Crear una cuenta y entrar con ella |
| `/profile` | Tus eventos | Ver los eventos propios, separados en próximos y pasados, buscarlos y eliminarlos |
| `/create-event` | Crear evento | Registrar nombre, descripción, fecha, ubicación y capacidad |
| `/edit-event/:eventId` | Editar evento | Modificar un evento existente |

Las tres últimas piden una sesión abierta. Si el token venció, la aplicación vuelve al inicio de sesión y explica por qué.

## Experiencia de uso

- **Formularios:** cada campo tiene su etiqueta y muestra su propio error en español. Los datos se revisan antes de llamar a la API, y el botón se desactiva mientras se guarda para no crear el evento dos veces.
- **Eliminar pide confirmación**, porque no se puede deshacer.
- **La lista siempre explica su estado:** si está cargando, si aún no hay eventos, si la búsqueda no encontró nada o si falló la conexión, con un botón para reintentar.
- **Teclado y lectores de pantalla:** el foco va al primer campo con error, el diálogo se cierra con Esc y los avisos se anuncian.
- **Celular:** las pantallas se adaptan desde 390 px de ancho.

## Instalación

La forma más rápida es levantar todo el proyecto con Docker Compose desde [venueday](https://github.com/giselleandrea/venueday). Para ejecutar solo la interfaz necesitas Node.js 20 y la API en marcha:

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
| `src/components` | Pantallas y sus partes. `EventForm` se comparte entre crear y editar; `AuthLayout` y `AppLayout` son los marcos de las pantallas públicas y privadas |
| `src/hooks/useForm.js` | Valores, errores y envío de los formularios |
| `src/utils/axiosConfig.js` | Cliente HTTP: agrega el token y detecta la sesión vencida |
| `src/utils/getErrors.js` | Convierte el error de una petición en mensajes en español para cada campo |
| `src/utils/validate.js` | Revisa los datos antes de enviarlos |
| `src/utils/dates.js` | Fechas de los eventos, sin desfase por la zona horaria |
| `src/utils/session.js` | Guarda y borra el token |

## Autoría

**Giselle Quiceno** — [github.com/giselleandrea](https://github.com/giselleandrea)

## Licencia

[MIT](LICENSE)
