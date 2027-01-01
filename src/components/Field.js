import React from 'react';

// Campo con su etiqueta, ayuda y error, enlazados para lectores de pantalla
const Field = ({ label, name, hint, error, as: Control = 'input', ...props }) => {
    const id = `field-${name}`;
    const messageId = `${id}-message`;
    const message = error || hint;

    return (
        <div className="field">
            <label htmlFor={id}>{label}</label>
            <Control
                id={id}
                name={name}
                aria-invalid={Boolean(error)}
                aria-describedby={message ? messageId : undefined}
                {...props}
            />
            {message && <p id={messageId} className={error ? 'field-error' : 'field-hint'}>{message}</p>}
        </div>
    );
};

export default Field;
