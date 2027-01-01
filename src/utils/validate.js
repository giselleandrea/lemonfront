// Cada función devuelve { campo: mensaje } con lo que falta corregir antes de llamar a la API
const MIN_PASSWORD = 6;
const MAX_CAPACITY = 2147483647; // Límite de la columna en la base de datos

const isBlank = (value) => !String(value).trim();

const required = (values, messages) => {
    const errors = {};
    Object.entries(messages).forEach(([field, message]) => {
        if (isBlank(values[field])) errors[field] = message;
    });
    return errors;
};

const validateEmail = (email) => (/^\S+@\S+$/.test(email.trim()) ? {} : { email: 'Escribe un email como nombre@correo.com.' });

export const validateLogin = (values) => ({
    ...validateEmail(values.email),
    ...required(values, { email: 'Escribe tu email.', password: 'Escribe tu contraseña.' }),
});

export const validateSignup = (values) => {
    const errors = { ...validateEmail(values.email), ...required(values, { email: 'Escribe tu email.' }) };
    if (values.password.length < MIN_PASSWORD) {
        errors.password = `Usa al menos ${MIN_PASSWORD} caracteres.`;
    }
    if (values.password_confirmation !== values.password) {
        errors.password_confirmation = 'Las contraseñas no coinciden.';
    }
    return errors;
};

export const validateEvent = (values) => {
    const errors = required(values, {
        name: 'Escribe el nombre del evento.',
        description: 'Escribe una descripción.',
        event_date: 'Elige la fecha.',
        location: 'Escribe la ubicación.',
        capacity: 'Escribe cuántas personas caben.',
    });
    if (!errors.capacity) {
        const capacity = Number(values.capacity);
        if (!Number.isInteger(capacity) || capacity < 1) {
            errors.capacity = 'Escribe un número entero mayor que 0.';
        } else if (capacity > MAX_CAPACITY) {
            errors.capacity = 'Ese número es demasiado grande.';
        }
    }
    return errors;
};
