import React from 'react';

const ErrorMessages = ({ message, children }) => {
    if (!message) return null;

    return (
        <div className="alert" role="alert">
            <p>{message}</p>
            {children}
        </div>
    );
};

export default ErrorMessages;
