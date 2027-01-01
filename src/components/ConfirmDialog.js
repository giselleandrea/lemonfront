import React, { useEffect, useRef } from 'react';
import ErrorMessages from './ErrorMessages';

// <dialog> retiene el foco, se cierra con Esc y devuelve el foco al botón que lo abrió
const ConfirmDialog = ({ title, children, confirmLabel, busyLabel, busy, error, onConfirm, onClose }) => {
    const dialog = useRef(null);

    useEffect(() => {
        if (!dialog.current.open) dialog.current.showModal();
    }, []);

    return (
        <dialog
            ref={dialog}
            className="dialog"
            aria-labelledby="dialog-title"
            onCancel={(e) => busy && e.preventDefault()}
            onClose={onClose}
        >
            <h2 id="dialog-title">{title}</h2>
            <p>{children}</p>
            <ErrorMessages message={error} />
            <div className="dialog-actions">
                <button type="button" className="button button-secondary" disabled={busy} onClick={() => dialog.current.close()}>
                    Cancelar
                </button>
                <button type="button" className="button button-danger" disabled={busy} onClick={onConfirm}>
                    {busy ? busyLabel : confirmLabel}
                </button>
            </div>
        </dialog>
    );
};

export default ConfirmDialog;
