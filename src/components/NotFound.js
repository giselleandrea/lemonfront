import React from 'react';
import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle';

const NotFound = () => {
    usePageTitle('Página no encontrada');

    return (
        <main className="page">
            <div className="empty">
                <h1>Esta página no existe</h1>
                <p>Revisa la dirección o vuelve al inicio.</p>
                <Link className="button button-primary" to="/">Ir al inicio</Link>
            </div>
        </main>
    );
};

export default NotFound;
