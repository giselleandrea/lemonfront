import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getToken } from '../utils/session';
import logo from '../logo.svg';

// Marco de las pantallas públicas. Con la sesión abierta lleva directo a los eventos.
const AuthLayout = () => {
    if (getToken()) {
        return <Navigate to="/profile" replace />;
    }

    return (
        <div className="auth">
            <div className="auth-cover">
                <p className="brand"><img src={logo} alt="" />VenueDay</p>
                <p className="auth-slogan">El lugar y el día de cada evento.</p>
                <img className="auth-art" src={logo} alt="" />
            </div>
            <main className="auth-main">
                <div className="auth-form">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AuthLayout;
