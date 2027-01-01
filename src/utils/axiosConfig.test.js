import axios from './axiosConfig';

// Simula la respuesta del servidor sin hacer peticiones reales
const respondWith = (status) => {
  axios.defaults.adapter = (config) =>
    status < 400
      ? Promise.resolve({ status, data: {}, headers: {}, config })
      : Promise.reject(Object.assign(new Error(), { config, response: { status, data: {} } }));
};

const { location } = window;

beforeEach(() => {
  delete window.location;
  window.location = { assign: jest.fn() };
  localStorage.setItem('auth_token', 'token-de-prueba');
});

afterEach(() => {
  window.location = location;
  localStorage.clear();
});

test('envía el token guardado en cada petición', async () => {
  respondWith(200);
  const response = await axios.get('/events/events');

  expect(response.config.headers.Authorization).toBe('Bearer token-de-prueba');
});

test('si el token venció, lo borra y vuelve al inicio de sesión', async () => {
  respondWith(401);
  await expect(axios.get('/events/events')).rejects.toThrow();

  expect(localStorage.getItem('auth_token')).toBeNull();
  expect(window.location.assign).toHaveBeenCalledWith('/?sesion=vencida');
});

test('un inicio de sesión fallido no recarga la página', async () => {
  respondWith(401);
  await expect(axios.post('/auth/login', {})).rejects.toThrow();

  expect(window.location.assign).not.toHaveBeenCalled();
});
