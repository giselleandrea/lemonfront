import getErrors from './getErrors';

const respond = (status, data) => ({ response: { status, data } });

test('traduce los errores de validación de cada campo', () => {
  expect(getErrors(respond(422, {
    name: ["can't be blank"],
    capacity: ['must be greater than 0'],
    password: ['is too short (minimum is 6 characters)'],
  }))).toEqual({
    name: 'Completa este campo.',
    capacity: 'Debe ser mayor que 0.',
    password: 'Usa al menos 6 caracteres.',
  });
});

test('conserva el mensaje general de la API', () => {
  expect(getErrors(respond(403, { error: 'No autorizado' }))).toEqual({ error: 'No autorizado' });
});

test('un error interno no muestra detalles técnicos', () => {
  const errors = getErrors(respond(500, { status: 500, error: 'Internal Server Error', exception: 'PG::Error' }));

  expect(errors).toEqual({ error: 'El servidor tuvo un problema. Intenta de nuevo en unos minutos.' });
});

test('sin respuesta avisa que no hay conexión', () => {
  expect(getErrors(new Error('Network Error')).error).toMatch(/No se pudo conectar/);
});
