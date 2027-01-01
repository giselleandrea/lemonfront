import axios from 'axios';
import { clearToken, getToken } from './session';

const instance = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000', // Base URL del backend
});

instance.interceptors.request.use(
    config => {
        const token = getToken();
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

// Si el token falta o venció, se vuelve al inicio de sesión
instance.interceptors.response.use(
    response => response,
    error => {
        const isLogin = error.config?.url === '/auth/login';
        if (error.response?.status === 401 && !isLogin) {
            clearToken();
            window.location.assign('/?sesion=vencida');
        }
        return Promise.reject(error);
    }
);

export default instance;