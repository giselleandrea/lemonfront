import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import axios from './utils/axiosConfig';
import { longDate } from './utils/dates';

const event = {
  id: 7,
  name: 'Concierto',
  description: 'Al aire libre',
  event_date: '2024-08-20T00:00:00.000Z',
  location: 'Bogotá',
  capacity: 500,
};

// Fecha de dentro de `days` días, como la devuelve la API
const dateIn = (days) => {
  const date = new Date();
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + days));
  return utc.toISOString();
};

const openAt = (path) => {
  window.history.pushState({}, '', path);
  render(<App />);
};

const openWithSession = (path) => {
  localStorage.setItem('auth_token', 'token-de-prueba');
  openAt(path);
};

const fill = (label, text) => {
  const input = screen.getByLabelText(label);
  userEvent.clear(input);
  userEvent.type(input, text);
};

const click = (name) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('registro', () => {
  const fillSignup = () => {
    fill('Nombre de usuario (opcional)', 'ana');
    fill('Email', 'ana@example.com');
    fill('Contraseña', 'clave-ana');
    fill('Confirmar contraseña', 'clave-ana');
  };

  test('envía los datos a la API y entra con la cuenta nueva', async () => {
    const post = jest
      .spyOn(axios, 'post')
      .mockResolvedValueOnce({ data: {} })
      .mockResolvedValueOnce({ data: { auth_token: 'token-de-prueba' } });
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [] });
    openAt('/signup');

    fillSignup();
    click('Crear cuenta');

    expect(await screen.findByText('Tu cuenta está lista.')).toBeInTheDocument();
    expect(await screen.findByText('Todavía no tienes eventos')).toBeInTheDocument();
    expect(post).toHaveBeenNthCalledWith(1, '/user/signup', {
      username: 'ana',
      email: 'ana@example.com',
      password: 'clave-ana',
      password_confirmation: 'clave-ana',
    });
    expect(post).toHaveBeenNthCalledWith(2, '/auth/login', { email: 'ana@example.com', password: 'clave-ana' });
    expect(localStorage.getItem('auth_token')).toBe('token-de-prueba');
  });

  test('si la cuenta se creó pero no se pudo entrar, lleva al inicio de sesión', async () => {
    jest.spyOn(axios, 'post').mockResolvedValueOnce({ data: {} }).mockRejectedValueOnce(new Error('Network Error'));
    openAt('/signup');

    fillSignup();
    click('Crear cuenta');

    expect(await screen.findByText(/Tu cuenta está creada/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });

  test('revisa los datos antes de llamar a la API', async () => {
    const post = jest.spyOn(axios, 'post');
    openAt('/signup');

    fill('Email', 'ana');
    fill('Contraseña', '123');
    fill('Confirmar contraseña', '1234');
    click('Crear cuenta');

    expect(await screen.findByText('Escribe un email como nombre@correo.com.')).toBeInTheDocument();
    expect(screen.getByText('Usa al menos 6 caracteres.')).toBeInTheDocument();
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(post).not.toHaveBeenCalled();
  });

  test('muestra en español y en su campo el error de la API', async () => {
    jest.spyOn(axios, 'post').mockRejectedValue({ response: { status: 422, data: { email: ['has already been taken'] } } });
    openAt('/signup');

    fillSignup();
    click('Crear cuenta');

    expect(await screen.findByText('Ya existe una cuenta con este email.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
  });
});

describe('sesión', () => {
  test('al iniciar sesión guarda el token y muestra los eventos', async () => {
    jest.spyOn(axios, 'post').mockResolvedValue({ data: { auth_token: 'token-de-prueba' } });
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [event] });
    openAt('/');

    fill('Email', 'ana@example.com');
    fill('Contraseña', 'clave-ana');
    click('Iniciar sesión');

    expect(await screen.findByText('Concierto')).toBeInTheDocument();
    expect(screen.getByText(longDate('2024-08-20'))).toHaveTextContent(/20 de agosto de 2024/);
    expect(localStorage.getItem('auth_token')).toBe('token-de-prueba');
  });

  test('muestra el error de la API si las credenciales no son válidas', async () => {
    jest.spyOn(axios, 'post').mockRejectedValue({ response: { status: 401, data: { error: 'Credenciales no válidas' } } });
    openAt('/');

    fill('Email', 'ana@example.com');
    fill('Contraseña', 'otra-clave');
    click('Iniciar sesión');

    expect(await screen.findByText('Credenciales no válidas')).toBeInTheDocument();
  });

  test('sin sesión, las pantallas privadas llevan al inicio de sesión', () => {
    const get = jest.spyOn(axios, 'get');
    openAt('/profile');

    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
  });

  test('con la sesión abierta, el inicio lleva a los eventos', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [event] });
    openWithSession('/');

    expect(await screen.findByText('Concierto')).toBeInTheDocument();
  });

  test('explica que la sesión venció', () => {
    openAt('/?sesion=vencida');

    expect(screen.getByText('Tu sesión venció. Inicia sesión de nuevo.')).toBeInTheDocument();
  });

  test('cerrar sesión borra el token', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [] });
    openWithSession('/profile');
    await screen.findByText('Todavía no tienes eventos');

    click('Cerrar sesión');

    expect(await screen.findByText('Crear una cuenta')).toBeInTheDocument();
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
});

describe('lista de eventos', () => {
  test('separa los próximos de los pasados, y hoy cuenta como próximo', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({
      data: [
        { ...event, id: 1, name: 'Hace un mes', event_date: dateIn(-30) },
        { ...event, id: 2, name: 'Ayer', event_date: dateIn(-1) },
        { ...event, id: 3, name: 'De hoy', event_date: dateIn(0) },
        { ...event, id: 4, name: 'La otra semana', event_date: dateIn(7) },
      ],
    });
    openWithSession('/profile');
    await screen.findByText('De hoy');

    const [upcoming, past] = screen.getAllByRole('list');
    const names = (list) => within(list).getAllByRole('heading').map((heading) => heading.textContent);
    expect(names(upcoming)).toEqual(['De hoy', 'La otra semana']);
    expect(names(past)).toEqual(['Ayer', 'Hace un mes']);
    expect(within(upcoming).getByText('Hoy')).toBeInTheDocument();
    expect(within(upcoming).getByText('En 7 días')).toBeInTheDocument();
  });

  test('busca sin distinguir tildes ni mayúsculas', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [event, { ...event, id: 8, name: 'Taller', location: 'Cali' }] });
    openWithSession('/profile');
    await screen.findByText('Concierto');

    fill('Buscar eventos', 'BOGOTA');
    await waitFor(() => expect(screen.queryByText('Taller')).not.toBeInTheDocument());
    expect(screen.getByText('Concierto')).toBeInTheDocument();

    fill('Buscar eventos', 'nada');
    expect(await screen.findByText('Ningún evento coincide con «nada»')).toBeInTheDocument();
    click('Borrar búsqueda');
    expect(await screen.findByText('Taller')).toBeInTheDocument();
  });

  test('si no hay conexión avisa y permite reintentar', async () => {
    jest.spyOn(axios, 'get').mockRejectedValueOnce(new Error('Network Error')).mockResolvedValueOnce({ data: [event] });
    openWithSession('/profile');

    expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
    click('Reintentar');

    expect(await screen.findByText('Concierto')).toBeInTheDocument();
  });

  test('pide confirmación antes de eliminar', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [event] });
    const remove = jest.spyOn(axios, 'delete').mockResolvedValue({});
    openWithSession('/profile');
    await screen.findByText('Concierto');

    click('Eliminar Concierto');
    expect(await screen.findByText('¿Eliminar «Concierto»?')).toBeInTheDocument();
    click('Cancelar');
    await waitFor(() => expect(screen.queryByText('¿Eliminar «Concierto»?')).not.toBeInTheDocument());
    expect(remove).not.toHaveBeenCalled();

    click('Eliminar Concierto');
    userEvent.click(await screen.findByText('Eliminar evento'));

    expect(await screen.findByText('Se eliminó «Concierto».')).toBeInTheDocument();
    expect(screen.queryByText('Concierto')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Tus eventos' })).toHaveFocus());
    expect(remove).toHaveBeenCalledWith('/events/delete/7');
  });

  test('si no se pudo eliminar, el evento sigue en la lista', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [event] });
    jest.spyOn(axios, 'delete').mockRejectedValue(new Error('Network Error'));
    openWithSession('/profile');
    await screen.findByText('Concierto');

    click('Eliminar Concierto');
    userEvent.click(await screen.findByText('Eliminar evento'));

    expect(await screen.findByText(/No se pudo conectar con el servidor/)).toBeInTheDocument();
    expect(screen.getByText('Concierto')).toBeInTheDocument();
  });
});

describe('formulario de evento', () => {
  const fillEvent = () => {
    fill('Nombre', 'Concierto');
    fill('Fecha', '2024-08-20');
    fill('Capacidad', '500');
    fill('Ubicación', 'Bogotá');
    fill('Descripción', 'Al aire libre');
  };

  test('señala lo que falta antes de llamar a la API', async () => {
    const post = jest.spyOn(axios, 'post');
    openWithSession('/create-event');

    fillEvent();
    userEvent.clear(screen.getByLabelText('Ubicación'));
    fill('Capacidad', '0');
    click('Crear evento');

    expect(await screen.findByText('Escribe la ubicación.')).toBeInTheDocument();
    expect(screen.getByText('Escribe un número entero mayor que 0.')).toBeInTheDocument();
    expect(screen.getByLabelText('Capacidad')).toHaveFocus();
    expect(post).not.toHaveBeenCalled();
  });

  test('mientras guarda no permite enviar dos veces', async () => {
    let finish;
    const post = jest.spyOn(axios, 'post').mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [event] });
    openWithSession('/create-event');

    fillEvent();
    click('Crear evento');
    const button = await screen.findByRole('button', { name: 'Guardando…' });
    expect(button).toBeDisabled();
    userEvent.click(button);
    finish({ data: event });

    expect(await screen.findByText('Se creó «Concierto».')).toBeInTheDocument();
    expect(post).toHaveBeenCalledTimes(1);
  });

  test('al editar conserva la fecha del evento y envía los cambios', async () => {
    jest.spyOn(axios, 'get').mockResolvedValueOnce({ data: event }).mockResolvedValueOnce({ data: [event] });
    const put = jest.spyOn(axios, 'put').mockResolvedValue({ data: event });
    openWithSession('/edit-event/7');

    expect(await screen.findByDisplayValue('2024-08-20')).toBeInTheDocument();
    fill('Capacidad', '600');
    click('Guardar cambios');

    expect(await screen.findByText('Se guardaron los cambios de «Concierto».')).toBeInTheDocument();
    expect(put).toHaveBeenCalledWith('/events/update/7', {
      event: expect.objectContaining({ event_date: '2024-08-20', capacity: '600' }),
    });
  });

  test('avisa si el evento ya no existe', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue({ response: { status: 404, data: { error: 'Registro no encontrado' } } });
    openWithSession('/edit-event/7');

    expect(await screen.findByText('Este evento no existe o ya se eliminó.')).toBeInTheDocument();
  });
});

test('una dirección desconocida muestra cómo volver', async () => {
  openAt('/no-existe');

  userEvent.click(screen.getByText('Ir al inicio'));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument());
});
