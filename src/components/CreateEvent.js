import React from 'react';
import EventForm from './EventForm';
import axios from '../utils/axiosConfig';
import usePageTitle from '../hooks/usePageTitle';

const CreateEvent = () => {
    usePageTitle('Crear evento');

    const handleSubmit = async (formData) => {
        return axios.post('/events/create', { event: formData });
    };

    return <EventForm onSubmit={handleSubmit} />;
};

export default CreateEvent;
