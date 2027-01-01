import React from 'react';

const ShowPassword = ({ checked, onChange }) => (
    <label className="checkbox">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        Mostrar contraseña
    </label>
);

export default ShowPassword;
