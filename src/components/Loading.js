import React from 'react';

const Loading = ({ label }) => (
    <div role="status">
        <p className="muted">{label}</p>
        <div className="skeleton" aria-hidden="true" />
        <div className="skeleton" aria-hidden="true" />
    </div>
);

export default Loading;
