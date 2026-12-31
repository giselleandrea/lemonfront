import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import axios from './utils/axiosConfig';

const event = {
  id: 7,
  name: 'Concierto',
  description: 'Al aire libre',
  event_date: '2024-08-20T00:00:00.000Z',
  location: 'Bogotá',
  capacity: 500,
};

const openAt = (path) => {
  window.history.pushState({}, '', path);
  render(<App />);
};

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('el registro envía los datos a la API', async () => {
  const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: {} });
  openAt('/signup');

  userEvent.type(screen.getByPlaceholderText('Nombre de usuario'), 'ana');
  userEvent.type(screen.getByPlaceholderText('Email'), 'ana@example.com');
  userEvent.type(screen.getByPlaceholderText('Contraseña'), 'clave-ana');
  userEvent.type(screen.getByPlaceholderText('Confirmar contraseña'), 'clave-ana');
  userEvent.click(screen.getByText('Crear'));

  expect(await screen.findByText(/Usuario creado con éxito/)).toBeInTheDocument();
  expect(post).toHaveBeenCalledWith('/user/signup', {
    username: 'ana',
    email: 'ana@example.com',
    password: 'clave-ana',
    password_confirmation: 'clave-ana',
  });
});

test('al iniciar sesión guarda el token y muestra los eventos', async () => {
  jest.spyOn(axios, 'post').mockResolvedValue({ data: { auth_token: 'token-de-prueba' } });
  jest.spyOn(axios, 'get').mockResolvedValue({ data: [event] });
  openAt('/');

  userEvent.type(screen.getByPlaceholderText('Email'), 'ana@example.com');
  userEvent.type(screen.getByPlaceholderText('Contraseña'), 'clave-ana');
  userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

  expect(await screen.findByText('Concierto')).toBeInTheDocument();
  expect(screen.getByText('20/8/2024')).toBeInTheDocument();
  expect(localStorage.getItem('auth_token')).toBe('token-de-prueba');
});

test('muestra el error de la API si las credenciales no son válidas', async () => {
  jest.spyOn(axios, 'post').mockRejectedValue({ response: { status: 401, data: { error: 'Credenciales no válidas' } } });
  openAt('/');

  userEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));

  expect(await screen.findByText('Credenciales no válidas')).toBeInTheDocument();
});

test('avisa si no hay conexión con el servidor', async () => {
  jest.spyOn(axios, 'get').mockRejectedValue(new Error('Network Error'));
  openAt('/profile');

  expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
});

test('al editar conserva la fecha del evento y envía los cambios', async () => {
  jest.spyOn(axios, 'get').mockResolvedValue({ data: event });
  const put = jest.spyOn(axios, 'put').mockResolvedValue({ data: event });
  openAt('/edit-event/7');

  expect(await screen.findByDisplayValue('2024-08-20')).toBeInTheDocument();
  const capacity = screen.getByPlaceholderText('Capacidad');
  userEvent.clear(capacity);
  userEvent.type(capacity, '600');
  userEvent.click(screen.getByText('Actualizar evento'));

  expect(await screen.findByText('¡Evento actualizado con éxito!')).toBeInTheDocument();
  expect(put).toHaveBeenCalledWith('/events/update/7', {
    event: expect.objectContaining({ event_date: '2024-08-20', capacity: '600' }),
  });
});

test('elimina un evento y vuelve a cargar la lista', async () => {
  jest.spyOn(axios, 'get').mockResolvedValueOnce({ data: [event] }).mockResolvedValueOnce({ data: [] });
  const remove = jest.spyOn(axios, 'delete').mockResolvedValue({});
  openAt('/profile');

  userEvent.click(await screen.findByText('Eliminar'));

  await waitFor(() => expect(screen.queryByText('Concierto')).not.toBeInTheDocument());
  expect(remove).toHaveBeenCalledWith('/events/delete/7');
});

test('cerrar sesión borra el token', async () => {
  localStorage.setItem('auth_token', 'token-de-prueba');
  jest.spyOn(axios, 'get').mockResolvedValue({ data: [] });
  openAt('/profile');

  userEvent.click(screen.getByText('Cerrar sesión'));

  expect(await screen.findByText('Registrarme')).toBeInTheDocument();
  expect(localStorage.getItem('auth_token')).toBeNull();
});
