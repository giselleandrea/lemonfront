import React, { useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { clearToken, getToken } from '../utils/session';
import logo from '../logo.svg';

// Marco de las pantallas privadas. Sin sesión lleva al inicio de sesión.
const AppLayout = () => {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    if (!getToken()) {
        return <Navigate to="/" replace />;
    }

    const handleLogout = () => {
        clearToken();
        navigate('/');
    };

    return (
        <>
            <header className="topbar">
                <div className="topbar-content">
                    <Link to="/profile" className="brand"><img src={logo} alt="" />VenueDay</Link>
                    <button type="button" className="button button-quiet" onClick={handleLogout}>Cerrar sesión</button>
                </div>
            </header>
            <main className="page">
                <Outlet />
            </main>
        </>
    );
};

export default AppLayout;
