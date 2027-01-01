import { useState } from 'react';
import getErrors from '../utils/getErrors';

const focusFirstError = (form, errors) => {
    [...form.elements].find((element) => errors[element.name])?.focus();
};

// Valores, errores y envío de un formulario. Mientras se envía, `sending` evita que se envíe dos veces.
const useForm = ({ initialValues, validate, onSubmit }) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [sending, setSending] = useState(false);

    const handleChange = ({ target }) => {
        setValues((current) => ({ ...current, [target.name]: target.value }));
        setErrors((current) => ({ ...current, [target.name]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (sending) return;

        const form = e.currentTarget;
        const showErrors = (found) => {
            setErrors(found);
            focusFirstError(form, found);
        };

        const invalid = validate(values);
        if (Object.keys(invalid).length > 0) {
            showErrors(invalid);
            return;
        }

        setErrors({});
        setSending(true);
        try {
            await onSubmit(values);
        } catch (error) {
            showErrors(getErrors(error));
        } finally {
            setSending(false);
        }
    };

    // Propiedades que necesita cada campo
    const field = (name) => ({ name, value: values[name], error: errors[name], onChange: handleChange });

    return { values, errors, sending, field, handleSubmit };
};

export default useForm;
