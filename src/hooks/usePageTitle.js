import { useEffect } from 'react';

const usePageTitle = (title) => {
    useEffect(() => {
        document.title = `${title} · VenueDay`;
    }, [title]);
};

export default usePageTitle;
