import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../utils/axiosConfig';
import { saveToken } from '../utils/session';
import { validateSignup } from '../utils/validate';
import useForm from '../hooks/useForm';
import usePageTitle from '../hooks/usePageTitle';
import ErrorMessages from './ErrorMessages';
import Field from './Field';
import ShowPassword from './ShowPassword';

const RegisterForm = () => {
    usePageTitle('Crear una cuenta');
    const navigate = useNavigate();
    const [visible, setVisible] = useState(false);
    const passwordType = visible ? 'text' : 'password';

    const { errors, sending, field, handleSubmit } = useForm({
        initialValues: { username: '', email: '', password: '', password_confirmation: '' },
        validate: validateSignup,
        onSubmit: async (values) => {
            await axios.post('/user/signup', values);
            try {
                const { email, password } = values;
                const response = await axios.post('/auth/login', { email, password });
                saveToken(response.data.auth_token);
            } catch {
                // La cuenta ya existe: reintentar el registro daría un error de email repetido
                navigate('/', { state: { notice: 'Tu cuenta está creada. Inicia sesión para entrar.' } });
                return;
            }
            navigate('/profile', { state: { notice: 'Tu cuenta está lista.' } });
        },
    });

    return (
        <>
            <h1>Crear una cuenta</h1>
            <form onSubmit={handleSubmit} noValidate>
                <Field label="Nombre de usuario (opcional)" type="text" autoComplete="username" {...field('username')} />
                <Field label="Email" type="email" autoComplete="email" {...field('email')} />
                <Field label="Contraseña" type={passwordType} autoComplete="new-password" hint="Al menos 6 caracteres." {...field('password')} />
                <Field label="Confirmar contraseña" type={passwordType} autoComplete="new-password" {...field('password_confirmation')} />
                <ShowPassword checked={visible} onChange={setVisible} />
                <ErrorMessages message={errors.error} />
                <button type="submit" className="button button-primary button-wide" disabled={sending}>
                    {sending ? 'Creando cuenta…' : 'Crear cuenta'}
                </button>
            </form>
            <p className="auth-switch">¿Ya tienes cuenta? <Link to="/">Iniciar sesión</Link></p>
        </>
    );
};

export default RegisterForm;
