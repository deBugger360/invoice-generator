const KEY = 'PRO_INVOICE_DATA';

export const storage = {
    save: (data) => {
        // Debouncing logic could be added here for performance
        localStorage.setItem(KEY, JSON.stringify(data));
    },
    load: () => {
        const raw = localStorage.getItem(KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        // Migration check
        if (data.metadata.version < 1.0) {
            console.log("Migrating...");
            data.metadata.version = 1.0;
        }
        return data;
    }
};