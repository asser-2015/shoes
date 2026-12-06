const cart = [];

document.addEventListener('DOMContentLoaded', () => {
    const cartIcon = document.querySelector('.cart-icon');
    const favoriteIcon = document.querySelector('.favorite-icon');
    const addButtons = document.querySelectorAll('.add-to-cart');
    const loginForm = document.querySelector('.contact-form form');
    const cartPanel = document.querySelector('.cart-panel');
    const cartItems = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total');
    const cartOverlay = document.querySelector('.cart-overlay');
    const productQuantityInputs = document.querySelectorAll('.product-quantity-input');
    const productQuantityButtons = document.querySelectorAll('.product-quantity-minus, .product-quantity-plus');
    const menuButton = document.querySelector('.menu-button');
    const navLinks = document.querySelector('.nav-links');
    const cartCount = document.createElement('span');
    const pound = '\u00a3';

    cartCount.className = 'cart-count';
    cartCount.textContent = '0';
    cartIcon?.parentElement?.appendChild(cartCount);

    productQuantityInputs.forEach((input) => {
        input.addEventListener('change', () => {
            const quantity = Number.parseInt(input.value, 10);
            input.value = Number.isSafeInteger(quantity) && quantity > 0 ? quantity : '1';
        });
    });

    productQuantityButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const input = button.closest('.product-quantity')?.querySelector('.product-quantity-input');
            if (!input) return;

            const currentQuantity = Number.parseInt(input.value, 10);
            const safeQuantity = Number.isSafeInteger(currentQuantity) && currentQuantity > 0 ? currentQuantity : 1;
            const adjustment = button.classList.contains('product-quantity-plus') ? 1 : -1;
            input.value = Math.max(1, safeQuantity + adjustment);
        });
    });

    addButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const card = button.closest('.card');
            const quantityInput = card?.querySelector('.product-quantity-input');
            const selectedQuantity = Number.parseInt(quantityInput?.value || '1', 10);
            const quantity = Number.isSafeInteger(selectedQuantity) && selectedQuantity > 0 ? selectedQuantity : 1;
            if (quantityInput) quantityInput.value = String(quantity);
            const item = {
                name: card?.querySelector('h2')?.textContent.trim() || 'Product',
                image: card?.querySelector('img')?.src || '',
                price: Number.parseFloat(card?.querySelector('.card-price')?.textContent) || 0
            };

            const existingItem = cart.find((cartItem) => cartItem.name === item.name);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({ ...item, quantity });
            }

            updateCartCount();
            renderCart();
            button.textContent = `Added ${quantity}!`;
            window.setTimeout(() => { button.textContent = 'Add To Cart'; }, 1200);
        });
    });

    cartIcon?.addEventListener('click', () => {
        cartPanel?.classList.add('cart-panel-open');
        cartPanel?.setAttribute('aria-hidden', 'false');
        cartOverlay?.classList.add('cart-overlay-visible');
        document.body.classList.add('cart-open');
    });

    function closeCart() {
        cartPanel?.classList.remove('cart-panel-open', 'checkout-open');
        cartPanel?.setAttribute('aria-hidden', 'true');
        cartOverlay?.classList.remove('cart-overlay-visible');
        document.body.classList.remove('cart-open');
    }

    function renderCart() {
        if (!cartItems || !cartTotal) return;
        cartItems.innerHTML = '';
        if (!cart.length) {
            cartItems.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
            cartTotal.textContent = `0${pound}`;
            return;
        }

        cart.forEach((item, index) => {
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <strong>${item.name}</strong>
                    <span>${item.price}${pound} each · &times;${item.quantity}</span>
                </div>
                <button class="remove-item" type="button" aria-label="Remove ${item.name}">&times;</button>
            `;

            itemElement.querySelector('.remove-item').addEventListener('click', () => {
                cart.splice(index, 1);
                updateCartCount();
                renderCart();
            });
            cartItems.appendChild(itemElement);
        });
        cartTotal.textContent = `${cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}${pound}`;
    }

    function updateCartCount() {
        cartCount.textContent = cart.reduce((total, cartItem) => total + cartItem.quantity, 0);
    }

    document.querySelector('.close-cart')?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);

    document.querySelector('.checkout-button')?.addEventListener('click', () => {
        if (!cart.length) {
            window.alert('Add an item to your cart before checking out.');
            return;
        }
        cartPanel?.classList.add('checkout-open');
    });

    document.querySelector('.back-to-cart')?.addEventListener('click', () => {
        cartPanel?.classList.remove('checkout-open');
    });

    document.querySelector('.checkout-form')?.addEventListener('submit', (event) => {
        event.preventDefault();
        window.alert('Order placed successfully!');
        event.currentTarget.reset();
        cart.length = 0;
        cartCount.textContent = '0';
        renderCart();
        cartPanel?.classList.remove('checkout-open');
    });

    favoriteIcon?.addEventListener('click', () => {
        favoriteIcon.classList.toggle('wishlist-active');
        favoriteIcon.setAttribute('aria-pressed', favoriteIcon.classList.contains('wishlist-active'));
    });

    menuButton?.addEventListener('click', () => {
        const isOpen = navLinks?.classList.toggle('open');
        menuButton.setAttribute('aria-expanded', String(Boolean(isOpen)));
    });

    document.addEventListener('click', (event) => {
        if (!navLinks?.classList.contains('open')) return;
        if (navLinks.contains(event.target) || menuButton?.contains(event.target)) return;
        navLinks.classList.remove('open');
        menuButton?.setAttribute('aria-expanded', 'false');
    });

    navLinks?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuButton?.setAttribute('aria-expanded', 'false');
        });
    });

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        closeCart();
        navLinks?.classList.remove('open');
        menuButton?.setAttribute('aria-expanded', 'false');
    });

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                event.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    loginForm?.addEventListener('submit', (event) => {
        event.preventDefault();
        window.alert('Thanks! You are signed in.');
        loginForm.reset();
    });
});
