import React from 'react';
import { Link } from 'react-router-dom';
import { countdown, longDate, shortMonth, toDay } from '../utils/dates';

const EventItem = ({ event, past, onDelete }) => {
    const day = toDay(event.event_date);
    const remaining = countdown(day);

    return (
        <li className={past ? 'event event-past' : 'event'}>
            <div className="event-day" aria-hidden="true">
                <span className="event-month">{shortMonth(day)}</span>
                <span className="event-number">{Number(day.slice(8))}</span>
            </div>
            <div className="event-info">
                <h3>{event.name}</h3>
                <p className="event-date">
                    <time dateTime={day}>{longDate(day)}</time>
                    {remaining && <span className="event-countdown">{remaining}</span>}
                </p>
                <p className="event-place">
                    {event.location} · {event.capacity === 1 ? '1\u00a0persona' : `${event.capacity.toLocaleString('es-CO')}\u00a0personas`}
                </p>
                <p className="event-description">{event.description}</p>
            </div>
            <div className="event-actions">
                <Link className="button button-secondary" to={`/edit-event/${event.id}`} aria-label={`Editar ${event.name}`}>Editar</Link>
                <button type="button" className="button button-quiet-danger" onClick={() => onDelete(event)} aria-label={`Eliminar ${event.name}`}>Eliminar</button>
            </div>
        </li>
    );
};

export default EventItem;
