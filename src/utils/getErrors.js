// Errores que devuelve la API, o un mensaje propio si no hubo respuesta
const getErrors = (error) => {
    if (error.response?.data) {
        return error.response.data;
    }
    return { error: 'No se pudo conectar con el servidor. Intenta de nuevo.' };
};

export default getErrors;
