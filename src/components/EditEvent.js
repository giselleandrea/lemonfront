import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import EventForm from './EventForm';
import ErrorMessages from './ErrorMessages';
import Loading from './Loading';
import axios from '../utils/axiosConfig';
import getErrors from '../utils/getErrors';
import usePageTitle from '../hooks/usePageTitle';

const EditEvent = () => {
    usePageTitle('Editar evento');
    const { eventId } = useParams();
    const [event, setEvent] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await axios.get(`/events/event/${eventId}`);
                setEvent(response.data);
            } catch (e) {
                setError(e.response?.status === 404 ? 'Este evento no existe o ya se eliminó.' : getErrors(e).error);
            }
        };

        fetchEvent();
    }, [eventId]);

    const handleSubmit = async (formData) => {
        return axios.put(`/events/update/${eventId}`, { event: formData });
    };

    if (error) {
        return (
            <ErrorMessages message={error}>
                <Link className="button button-secondary" to="/profile">Volver a tus eventos</Link>
            </ErrorMessages>
        );
    }

    if (!event) {
        return <Loading label="Cargando el evento…" />;
    }

    return <EventForm initialValues={event} onSubmit={handleSubmit} isEdit />;
};

export default EditEvent;
