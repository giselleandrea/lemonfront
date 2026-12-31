import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import EventForm from './EventForm';
import axios from '../utils/axiosConfig';
import '../App.css';

const EditEvent = () => {
    const { eventId } = useParams();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);  // Estado para manejar la carga

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await axios.get(`/events/event/${eventId}`);
                setEvent(response.data);
            } catch (error) {
                console.error('Error fetching event:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [eventId]);

    const handleSubmit = async (formData) => {
        return axios.put(`/events/update/${eventId}`, { event: formData });
    };

    if (loading) {
        return <p>Cargando...</p>;
    }

    return (
        <div>
            {event ? (
                <EventForm initialValues={event} onSubmit={handleSubmit} isEdit />
            ) : (
                <p>No se pudo cargar el evento</p>
            )}
        </div>
    );
};

export default EditEvent;
