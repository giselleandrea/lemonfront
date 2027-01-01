// La API guarda la fecha del evento a medianoche en UTC. Se trabaja con el texto
// AAAA-MM-DD y se formatea en UTC: con la hora local se vería el día anterior.
const DAY_MS = 24 * 60 * 60 * 1000;

const format = (day, options) => new Date(day).toLocaleDateString('es-CO', { ...options, timeZone: 'UTC' });

export const toDay = (value) => (value || '').slice(0, 10);

// Hoy según el calendario de quien usa la aplicación
export const today = () => {
    const now = new Date();
    const pad = (number) => String(number).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

export const daysUntil = (day) => (Date.parse(day) - Date.parse(today())) / DAY_MS;

export const longDate = (day) => format(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const shortMonth = (day) => format(day, { month: 'short' }).replace('.', '');

export const countdown = (day) => {
    const days = daysUntil(day);
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Mañana';
    return days > 1 && days <= 30 ? `En ${days} días` : '';
};
