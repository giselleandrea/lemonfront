import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from '../utils/axiosConfig';
import getErrors from '../utils/getErrors';
import { daysUntil, toDay } from '../utils/dates';
import usePageTitle from '../hooks/usePageTitle';
import ConfirmDialog from './ConfirmDialog';
import ErrorMessages from './ErrorMessages';
import EventItem from './EventItem';
import Loading from './Loading';

// «Bogotá» y «bogota» encuentran lo mismo
const normalize = (text) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const matches = (event, search) =>
    normalize(`${event.name} ${event.location} ${event.description}`).includes(normalize(search.trim()));

const isPast = (event) => daysUntil(toDay(event.event_date)) < 0;

const Profile = () => {
    usePageTitle('Tus eventos');
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const title = useRef(null);
    const [events, setEvents] = useState(null); // null mientras carga
    const [loadError, setLoadError] = useState(null);
    const [search, setSearch] = useState('');
    const [notice, setNotice] = useState(state?.notice);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState(null);
    const [deletedId, setDeletedId] = useState(null);

    const fetchEvents = useCallback(async () => {
        setLoadError(null);
        try {
            const response = await axios.get('/events/events');
            setEvents(response.data);
        } catch (error) {
            setLoadError(getErrors(error).error);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    // El aviso se muestra una vez: no debe volver al recargar la página
    useEffect(() => {
        if (state?.notice) navigate(pathname, { replace: true, state: null });
    }, [state, pathname, navigate]);

    // El botón que abrió el diálogo ya no existe: el foco pasa al título
    useEffect(() => {
        if (deletedId) title.current.focus();
    }, [deletedId]);

    const askDelete = (event) => {
        setDeleteError(null);
        setToDelete(event);
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await axios.delete(`/events/delete/${toDelete.id}`);
        } catch (error) {
            // Un 404 indica que ya se había eliminado, por ejemplo en otra pestaña
            if (error.response?.status !== 404) {
                setDeleteError(getErrors(error).error);
                return;
            }
        } finally {
            setDeleting(false);
        }
        setEvents((current) => current.filter((event) => event.id !== toDelete.id));
        setNotice(`Se eliminó «${toDelete.name}».`);
        setDeletedId(toDelete.id);
        setToDelete(null);
    };

    const renderEvents = () => {
        if (loadError) {
            return (
                <ErrorMessages message={loadError}>
                    <button type="button" className="button button-secondary" onClick={fetchEvents}>Reintentar</button>
                </ErrorMessages>
            );
        }
        if (!events) {
            return <Loading label="Cargando tus eventos…" />;
        }
        if (events.length === 0) {
            return (
                <div className="empty">
                    <h2>Todavía no tienes eventos</h2>
                    <p>Crea el primero con su fecha, lugar y capacidad.</p>
                    <Link className="button button-primary" to="/create-event">Crear mi primer evento</Link>
                </div>
            );
        }

        const found = events.filter((event) => matches(event, search));
        const upcoming = found.filter((event) => !isPast(event));
        const past = found.filter(isPast).reverse(); // El más reciente primero
        const renderList = (list, isPastList) => (
            <ul className="event-list">
                {list.map((event) => <EventItem key={event.id} event={event} past={isPastList} onDelete={askDelete} />)}
            </ul>
        );

        return (
            <>
                <input
                    type="search"
                    className="search"
                    aria-label="Buscar eventos"
                    placeholder="Buscar por nombre, lugar o descripción"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                {found.length === 0 ? (
                    <div className="empty">
                        <h2>Ningún evento coincide con «{search.trim()}»</h2>
                        <button type="button" className="button button-secondary" onClick={() => setSearch('')}>Borrar búsqueda</button>
                    </div>
                ) : (
                    <>
                        {(upcoming.length > 0 || !search.trim()) && (
                            <section>
                                <h2>Próximos <span className="count">{upcoming.length}</span></h2>
                                {upcoming.length > 0 ? renderList(upcoming, false) : <p className="muted">No tienes eventos próximos.</p>}
                            </section>
                        )}
                        {past.length > 0 && (
                            <section>
                                <h2>Pasados <span className="count">{past.length}</span></h2>
                                {renderList(past, true)}
                            </section>
                        )}
                    </>
                )}
            </>
        );
    };

    return (
        <>
            <div className="page-heading">
                <h1 ref={title} tabIndex={-1}>Tus eventos</h1>
                {events?.length !== 0 && <Link className="button button-primary" to="/create-event">Crear evento</Link>}
            </div>
            <div role="status">
                {notice && (
                    <p className="notice">
                        {notice}
                        <button type="button" className="notice-close" aria-label="Cerrar aviso" onClick={() => setNotice(null)}>×</button>
                    </p>
                )}
            </div>
            {renderEvents()}
            {toDelete && (
                <ConfirmDialog
                    title={`¿Eliminar «${toDelete.name}»?`}
                    confirmLabel="Eliminar evento"
                    busyLabel="Eliminando…"
                    busy={deleting}
                    error={deleteError}
                    onConfirm={handleDelete}
                    onClose={() => setToDelete(null)}
                >
                    El evento se borra de forma definitiva.
                </ConfirmDialog>
            )}
        </>
    );
};

export default Profile;
