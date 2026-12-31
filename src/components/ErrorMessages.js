import React from 'react';

const ErrorMessages = ({ errors }) => {
    return (
        <div className="error-messages">
            <h3>Error:</h3>
            <ul>
                {/* La API responde { error: mensaje } o { campo: [mensajes] } */}
                {Object.keys(errors).map((key) => (
                    <li key={key}>{key === 'error' ? errors[key] : `${key}: ${errors[key]}`}</li>
                ))}
            </ul>
        </div>
    );
};

export default ErrorMessages;