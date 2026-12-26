const flower = document.querySelector('.flower');
const flowers = ['ðŸŒ¸', 'ðŸŒ·', 'ðŸŒ¼', 'ðŸŒº', 'ðŸŒ»'];
let currentFlower = 0;

if (flower) {
	flower.addEventListener('click', () => {
		currentFlower = (currentFlower + 1) % flowers.length;
		flower.textContent = flowers[currentFlower];
	});
}

function backgroundColor() {
	const colors = ['#f6a68c'];
} 

const orderForm = document.querySelector('#order-form');
const quantityInput = document.querySelector('#quantity');
const pickupDateInput = document.querySelector('#pickupDate');
const orderTotal = document.querySelector('#order-total');
const formStatus = document.querySelector('#form-status');
const PRICE_PER_CAKE_POP = 2.5;

function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function updateOrderTotal() {
    if (!quantityInput || !orderTotal) return;
    const quantity = Number(quantityInput.value) || 0;
    orderTotal.textContent = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(quantity * PRICE_PER_CAKE_POP);
}

if (pickupDateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    pickupDateInput.min = localDateString(tomorrow);
}

if (quantityInput) {
    quantityInput.addEventListener('input', updateOrderTotal);
    updateOrderTotal();

    const savedDraft = sessionStorage.getItem('pink-day-order-draft');
    if (savedDraft) {
        try {
            const draft = JSON.parse(savedDraft);
            ['name', 'email', 'phone', 'flavor', 'quantity', 'pickupDate', 'notes'].forEach((field) => {
                if (draft[field] && orderForm.elements[field]) {
                    orderForm.elements[field].value = draft[field];
                }
            });
            updateOrderTotal();
        } catch {
            sessionStorage.removeItem('pink-day-order-draft');
        }
    }

    orderForm.addEventListener('input', () => {
        const data = new FormData(orderForm);
        const draft = Object.fromEntries(['name', 'email', 'phone', 'flavor', 'quantity', 'pickupDate', 'notes'].map((field) => [field, data.get(field)]));
        sessionStorage.setItem('pink-day-order-draft', JSON.stringify(draft));
    });
}

//Add an event
if (orderForm) {
    orderForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const data = new FormData(orderForm);
        const quantity = Number(data.get('quantity'));

        if (quantity < 6 || quantity % 6 !== 0) {
            formStatus.textContent = 'Please order in sets of 6.';
            quantityInput.focus();
            return;
        }

        if (pickupDateInput && pickupDateInput.value < pickupDateInput.min) {
            formStatus.textContent = 'Please choose a pickup date at least one day ahead.';
            pickupDateInput.focus();
            return;
        }

        formStatus.textContent = 'Preparing your order...';
        const total = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(quantity * PRICE_PER_CAKE_POP);

        const body = [
            `Name: ${data.get('name')}`,
            `Email: ${data.get('email')}`,
            `Phone: ${data.get('phone') || 'Not provided'}`,
            `Flavor: ${data.get('flavor')}`,
            `Quantity: ${data.get('quantity')}`,
            `Preferred pickup date: ${data.get('pickupDate')}`,
            `Payment preference: ${data.get('payment')}`,
            `Estimated total: ${total}`,
            `Notes: ${data.get('notes') || 'None'}`
        ].join('\n');

        const subject = encodeURIComponent('Cake pop order');
        window.location.href =
            `mailto:happychocolatepops@gmail.com?subject=${subject}&body=${encodeURIComponent(body)}`;

        const confirmation = new URLSearchParams({
            name: data.get('name') || '',
            flavor: data.get('flavor') || '',
            quantity: data.get('quantity') || '',
            pickupDate: data.get('pickupDate') || 'Not selected',
            total,
            payment: data.get('payment') || 'Not selected'
        });

        sessionStorage.removeItem('pink-day-order-draft');
        window.setTimeout(() => {
            window.location.href = `thank-you.html?${confirmation.toString()}`;
        }, 1200);
    });
}

const confirmationName = document.querySelector('#confirmation-name');

if (window.location.pathname.endsWith('thank-you.html')) {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('name');
    const flavor = params.get('flavor');
    const quantity = params.get('quantity');
    const pickupDate = params.get('pickupDate');
    const total = params.get('total');
    const payment = params.get('payment');

    if (confirmationName) {
        confirmationName.textContent = name ? `Thank you, ${name}!` : 'Thank you!';
    }
    document.querySelector('#confirmation-flavor').textContent = flavor || 'Not selected';
    document.querySelector('#confirmation-quantity').textContent = quantity || 'Not selected';
    document.querySelector('#confirmation-pickup').textContent = pickupDate || 'Not selected';
    document.querySelector('#confirmation-total').textContent = total || 'Not available';
    document.querySelector('#confirmation-payment').textContent = payment || 'Not selected';
}

