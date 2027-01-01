import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { daysUntil, toDay } from '../utils/dates';
import { validateEvent } from '../utils/validate';
import useForm from '../hooks/useForm';
import ErrorMessages from './ErrorMessages';
import Field from './Field';

const EventForm = ({ initialValues = {}, onSubmit, isEdit = false }) => {
    const navigate = useNavigate();

    const { values, errors, sending, field, handleSubmit } = useForm({
        initialValues: {
            name: initialValues.name || '',
            description: initialValues.description || '',
            event_date: toDay(initialValues.event_date), // El campo date solo acepta AAAA-MM-DD
            location: initialValues.location || '',
            capacity: initialValues.capacity || '',
        },
        validate: validateEvent,
        onSubmit: async (formData) => {
            await onSubmit(formData);
            const notice = isEdit ? `Se guardaron los cambios de «${formData.name}».` : `Se creó «${formData.name}».`;
            navigate('/profile', { state: { notice } });
        },
    });

    const isPast = values.event_date && daysUntil(values.event_date) < 0;

    return (
        <>
            <Link to="/profile" className="back-link">← Tus eventos</Link>
            <h1>{isEdit ? 'Editar evento' : 'Crear evento'}</h1>
            <form className="card" onSubmit={handleSubmit} noValidate>
                <Field label="Nombre" type="text" {...field('name')} />
                <div className="field-row">
                    <Field
                        label="Fecha"
                        type="date"
                        hint={isPast ? 'Esta fecha ya pasó: el evento aparecerá en «Pasados».' : undefined}
                        {...field('event_date')}
                    />
                    <Field label="Capacidad" type="number" min="1" inputMode="numeric" hint="Número máximo de personas." {...field('capacity')} />
                </div>
                <Field label="Ubicación" type="text" hint="Ciudad, dirección o nombre del lugar." {...field('location')} />
                <Field label="Descripción" as="textarea" rows="4" {...field('description')} />
                <ErrorMessages message={errors.error} />
                <div className="form-actions">
                    <button type="submit" className="button button-primary" disabled={sending}>
                        {sending ? 'Guardando…' : isEdit ? 'Guardar cambios' : 'Crear evento'}
                    </button>
                    <Link to="/profile" className="button button-quiet">Cancelar</Link>
                </div>
            </form>
        </>
    );
};

export default EventForm;
