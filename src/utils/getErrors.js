const FIELDS = ['name', 'description', 'event_date', 'location', 'capacity', 'username', 'email', 'password', 'password_confirmation'];

// La API valida en inglés
const TRANSLATIONS = [
    [/can't be blank/, () => 'Completa este campo.'],
    [/has already been taken/, () => 'Ya existe una cuenta con este email.'],
    [/is invalid/, () => 'Revisa el formato.'],
    [/is too short \(minimum is (\d+) characters\)/, (match) => `Usa al menos ${match[1]} caracteres.`],
    [/doesn't match/, () => 'Las contraseñas no coinciden.'],
    [/must be greater than (\d+)/, (match) => `Debe ser mayor que ${match[1]}.`],
    [/must be an integer/, () => 'Escribe un número entero.'],
    [/is not a number/, () => 'Escribe un número.'],
];

const translate = (message) => {
    for (const [pattern, text] of TRANSLATIONS) {
        const match = message.match(pattern);
        if (match) return text(match);
    }
    return message;
};

// Convierte el error de una petición en { campo: mensaje }.
// Lo que no corresponde a un campo del formulario queda en `error`.
const getErrors = (error) => {
    const { status, data } = error.response || {};
    if (!status) {
        return { error: 'No se pudo conectar con el servidor. Revisa tu conexión e intenta de nuevo.' };
    }
    if (status >= 500 || !data || typeof data !== 'object') {
        return { error: 'El servidor tuvo un problema. Intenta de nuevo en unos minutos.' };
    }
    if (data.error) {
        return { error: data.error };
    }

    const errors = {};
    Object.entries(data).forEach(([field, messages]) => {
        const message = translate([].concat(messages)[0]);
        if (FIELDS.includes(field)) {
            errors[field] = message;
        } else {
            errors.error = `${field}: ${message}`;
        }
    });
    return errors;
};

export default getErrors;
