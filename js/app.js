import { state, subscribe } from './state.js';
import { compressImage } from './utils.js';

const preview = document.getElementById('preview-content');
const itemsContainer = document.getElementById('items-container');

/**
 * RE-RENDER INPUTS: 
 * Since we add/remove rows, we need a function to re-draw 
 * the editor side so the inputs stay in sync with the state.
 */
const renderInputs = () => {
    itemsContainer.innerHTML = state.items.map((item, index) => `
        <div class="grid grid-cols-12 gap-2 items-center border-b pb-2" data-index="${index}">
            <input type="text" value="${item.desc}" placeholder="Description" 
                class="col-span-6 p-2 border rounded item-desc text-sm">
            <input type="number" value="${item.qty}" placeholder="Qty" 
                class="col-span-2 p-2 border rounded item-qty text-sm text-center">
            <input type="number" value="${item.rate}" placeholder="Rate" 
                class="col-span-3 p-2 border rounded item-rate text-sm text-right">
            <button class="col-span-1 text-red-400 hover:text-red-600 remove-item">×</button>
        </div>
    `).join('');
};

/**
 * RENDER PREVIEW:
 * Updates the visual A4 invoice document.
 */
const renderPreview = (data) => {
    document.documentElement.style.setProperty('--primary-color', data.primaryColor);
    
  const subtotal = data.items.reduce((sum, item) => sum + (item.qty * item.rate), 0);
    
    const formatCurrency = (amount, currencyCode) => {
        return new Intl.NumberFormat('en-NG', { // Use 'en-NG' for Naira formatting
            style: 'currency',
            currency: currencyCode,
        }).format(amount);
    };

    preview.innerHTML = `
        <div class="flex justify-between items-start mb-12">
            <div>
                ${data.sender.logo ? `<img src="${data.sender.logo}" class="h-20 mb-4 object-contain">` : ''}
                <h2 class="text-2xl font-bold" style="color: var(--primary-color)">${data.sender.name || 'Your Company'}</h2>
                <p class="text-slate-500 whitespace-pre-line text-sm">${data.sender.address || 'Your Address'}</p>
            </div>
            <div class="text-right">
                <h1 class="text-4xl font-light text-slate-300 uppercase tracking-widest">Invoice</h1>
                <p class="mt-4 text-slate-500 text-sm">Date: ${new Date().toLocaleDateString()}</p>
            </div>
        </div>

        <div class="mb-12">
            <p class="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2">Bill To:</p>
            <h3 class="text-lg font-bold text-slate-800">${data.client.name || 'Client Name'}</h3>
            <p class="text-slate-500 whitespace-pre-line text-sm">${data.client.address || 'Client Address'}</p>
        </div>

        <table class="w-full mb-12">
            <thead>
                <tr class="border-b-2 border-slate-100 text-left text-slate-400 text-[10px] uppercase">
                    <th class="py-3 font-semibold">Description</th>
                    <th class="py-3 font-semibold text-center">Qty</th>
                    <th class="py-3 font-semibold text-right">Rate</th>
                    <th class="py-3 font-semibold text-right">Amount</th>
                </tr>
            </thead>
            <tbody>
                ${data.items.map(item => `
                    <tr class="border-b border-slate-50 text-sm">
                        <td class="py-4 text-slate-700">${item.desc || 'New Service'}</td>
                        <td class="py-4 text-center text-slate-600">${formatCurrency(item.rate, data.currency)}</td>
                        <td class="py-4 text-right text-slate-600">$${item.rate.toLocaleString()}</td>
                       <td class="py-4 text-right font-bold text-slate-800">
                        ${formatCurrency(item.qty * item.rate, data.currency)}
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="flex justify-end">
            <div class="w-64 space-y-3">
                <div class="flex justify-between text-slate-500 text-sm">
                    <span>Subtotal:</span>
                    <span>${formatCurrency(subtotal, data.currency)}</span>
                </div>
                <div class="flex justify-between text-xl font-bold border-t pt-3" style="color: var(--primary-color)">
                    <span>Total:</span>
                    <span>${formatCurrency(subtotal, data.currency)}</span>
                </div>
            </div>
        </div>
    `;
};

// --- INITIALIZATION & EVENT LISTENERS ---

// 1. Sync Inputs when data changes (but not on every keystroke to avoid losing focus)
subscribe(renderPreview);

// 2. Initial Render
renderInputs();
renderPreview(state);

// 3. Header Input Listeners (Sender/Client)
document.getElementById('sender-name').addEventListener('input', e => state.sender = {...state.sender, name: e.target.value});
document.getElementById('sender-address').addEventListener('input', e => state.sender = {...state.sender, address: e.target.value});
document.getElementById('client-name').addEventListener('input', e => state.client = {...state.client, name: e.target.value});
document.getElementById('client-address').addEventListener('input', e => state.client = {...state.client, address: e.target.value});

// 4. Logo & Color
// 1. Better Logo Upload Listener
const logoInput = document.getElementById('logo-input');

logoInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
        // Change button state to show "Processing..."
        logoInput.disabled = true;
        
        const compressedBase64 = await compressImage(file);
        
        // Update state (This triggers Proxy -> Storage -> RenderPreview)
        state.sender = { ...state.sender, logo: compressedBase64 };
        
        alert("Logo uploaded successfully!");
    } catch (error) {
        console.error(error);
        alert("Error: " + error);
    } finally {
        logoInput.disabled = false;
    }
});

document.getElementById('color-picker').addEventListener('input', e => state.primaryColor = e.target.value);

// 5. Line Item Management (Event Delegation)
// We listen for inputs on the container because rows are dynamic
itemsContainer.addEventListener('input', e => {
    const row = e.target.closest('[data-index]');
    const index = parseInt(row.dataset.index);
    const updatedItems = [...state.items];
    
    if (e.target.classList.contains('item-desc')) updatedItems[index].desc = e.target.value;
    if (e.target.classList.contains('item-qty')) updatedItems[index].qty = Number(e.target.value);
    if (e.target.classList.contains('item-rate')) updatedItems[index].rate = Number(e.target.value);
    
    state.items = updatedItems; // Triggers Proxy + UI update
});

itemsContainer.addEventListener('click', e => {
    if (e.target.classList.contains('remove-item')) {
        const index = parseInt(e.target.closest('[data-index]').dataset.index);
        state.items = state.items.filter((_, i) => i !== index);
        renderInputs(); // Refresh the list
    }
});

document.getElementById('currency-select').addEventListener('change', e => {
    state.currency = e.target.value;
});


document.getElementById('currency-select').value = state.currency;

document.getElementById('add-item-btn').addEventListener('click', () => {
    state.items = [...state.items, { id: Date.now(), desc: '', qty: 1, rate: 0 }];
    renderInputs(); // Refresh the list
});

document.getElementById('print-btn').addEventListener('click', () => window.print());

