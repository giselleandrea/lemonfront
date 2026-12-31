import React from 'react';
import EventForm from './EventForm';
import axios from '../utils/axiosConfig';
import '../App.css';

const CreateEvent = () => {
    const handleSubmit = async (formData) => {
        return axios.post('/events/create', { event: formData });
    };

    return <EventForm onSubmit={handleSubmit} />;
};

export default CreateEvent;
