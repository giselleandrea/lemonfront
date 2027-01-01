import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from '../utils/axiosConfig';
import { saveToken } from '../utils/session';
import { validateLogin } from '../utils/validate';
import useForm from '../hooks/useForm';
import usePageTitle from '../hooks/usePageTitle';
import ErrorMessages from './ErrorMessages';
import Field from './Field';
import ShowPassword from './ShowPassword';

const Home = () => {
    usePageTitle('Iniciar sesión');
    const navigate = useNavigate();
    const { search, state } = useLocation();
    const [visible, setVisible] = useState(false);

    const { errors, sending, field, handleSubmit } = useForm({
        initialValues: { email: '', password: '' },
        validate: validateLogin,
        onSubmit: async (values) => {
            const response = await axios.post('/auth/login', values);
            saveToken(response.data.auth_token);
            navigate('/profile');
        },
    });

    const expired = new URLSearchParams(search).get('sesion') === 'vencida';
    const notice = expired ? 'Tu sesión venció. Inicia sesión de nuevo.' : state?.notice;

    return (
        <>
            <h1>Iniciar sesión</h1>
            {notice && <p className="notice" role="status">{notice}</p>}
            <form onSubmit={handleSubmit} noValidate>
                <Field label="Email" type="email" autoComplete="email" {...field('email')} />
                <Field label="Contraseña" type={visible ? 'text' : 'password'} autoComplete="current-password" {...field('password')} />
                <ShowPassword checked={visible} onChange={setVisible} />
                <ErrorMessages message={errors.error} />
                <button type="submit" className="button button-primary button-wide" disabled={sending}>
                    {sending ? 'Entrando…' : 'Iniciar sesión'}
                </button>
            </form>
            <p className="auth-switch">¿No tienes cuenta? <Link to="/signup">Crear una cuenta</Link></p>
        </>
    );
};

export default Home;
