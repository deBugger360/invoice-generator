import { storage } from './storage.js';

const sampleData = {
    metadata: { version: 1.0 },
    currency: 'NGN', // Use ISO codes (USD, NGN, EUR, etc.)
    sender: { name: 'Creatives Inc.', address: '123 Studio Way, Lagos', logo: '' },
    client: { name: 'John Doe', address: '456 Client Blvd, Abuja' },
    items: [{ id: 1, desc: 'Web Design', qty: 1, rate: 1500 }],
    primaryColor: '#2563eb'
};

// Listeners array to update UI when state changes
let listeners = [];
export const subscribe = (fn) => listeners.push(fn);

const handler = {
    set(target, prop, value) {
        target[prop] = value;
        storage.save(target);
        listeners.forEach(fn => fn(target));
        return true;
    }
};

const savedData = storage.load();
export const state = new Proxy(savedData || sampleData, handler);