import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../utils/axiosConfig';
import ErrorMessages from './ErrorMessages';
import getErrors from '../utils/getErrors';
import '../App.css';

// La API guarda la fecha a medianoche en UTC: sin timeZone se vería el día anterior
const formatDate = (date) => new Date(date).toLocaleDateString('es-CO', { timeZone: 'UTC' });

const Profile = () => {
    const [events, setEvents] = useState([]);
    const [errors, setErrors] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        try {
            const response = await axios.get('/events/events');
            setEvents(response.data);
        } catch (error) {
            console.error('Error fetching events:', error);
            setErrors(getErrors(error));
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`/events/delete/${id}`);
            fetchEvents();
        } catch (error) {
            console.error('Error deleting event:', error);
            setErrors(getErrors(error));
        }
    };

    const redirectToCreateEvent = () => {
        navigate('/create-event');
    };

    const redirectToEditEvent = (id) => {
        navigate(`/edit-event/${id}`);
    };

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        navigate('/');
    };

    return (
        <div className="profile-container">
            <h2 className="profile-title">Tus Eventos</h2>
            <button className="profile-button" onClick={redirectToCreateEvent}>
                Crear Evento
            </button>
            {errors && <ErrorMessages errors={errors} />}
            <ul className="event-list">
                {events.map((event) => (
                    <li key={event.id} className="event-item">
                        <div className="event-name">{event.name}</div>
                        <div className="event-date">{formatDate(event.event_date)}</div>
                        <div className="event-description">{event.location}</div>
                        <div className="event-capacity">Capacidad: {event.capacity}</div>
                        <div className="event-description">{event.description}</div>
                        <div className="event-actions">
                            <button className="edit-button" onClick={() => redirectToEditEvent(event.id)}>Editar</button>
                            <button className="delete-button" onClick={() => handleDelete(event.id)}>Eliminar</button>
                        </div>
                    </li>
                ))}
            </ul>
            <button className="back-button" onClick={handleLogout}>Cerrar sesión</button>
        </div>
    );
};

export default Profile;
