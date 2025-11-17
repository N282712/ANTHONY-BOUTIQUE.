document.addEventListener('DOMContentLoaded', () => {
    const productCatalog = document.getElementById('product-catalog');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    const productModal = new bootstrap.Modal(document.getElementById('productModal'));
    const productModalBody = document.getElementById('productModalBody');
    const paymentModal = new bootstrap.Modal(document.getElementById('paymentModal'));
    const cartOffcanvas = new bootstrap.Offcanvas(document.getElementById('cartOffcanvas'));
    const translateBtn = document.getElementById('translate-btn');

    let allProducts = [];
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let currentLang = 'es';

    const translations = {
        es: {
            translateTo: "Translate to English",
            cart: "Carrito",
            categories: "Categorías",
            all: "Todos",
            womens: "Ropa para Damas",
            mens: "Ropa para Caballeros",
            jewelery: "Joyas",
            electronics: "Aparatos Electrónicos",
            catalogTitle: "Catálogo de Productos",
            productDetails: "Detalles del Producto",
            cartTitle: "🛒 Carrito de Compras",
            total: "Total",
            checkout: "Ir a Pagar 💳",
            paymentGateway: "💳 Pasarela de Pago",
            fullName: "Nombre Completo",
            cardNumber: "Número de Tarjeta",
            expiryDate: "Fecha de Vencimiento",
            cvv: "Código de Seguridad",
            payNow: "Pagar Ahora ✅",
            socialMedia: "Redes Sociales",
            seeMore: "Ver más",
            addToCart: "Agregar al Carrito 🛒",
            quantity: "Cantidad",
            emptyCart: "Tu carrito está vacío.",
            paymentSuccess: "✅ ¡Pago exitoso! Tu ticket se está descargando.",
            paymentError: "Por favor, completa todos los campos de pago.",
            slogan: "Las mejores ofertas sin salir de casa"
        },
        en: {
            translateTo: "Traducir a Español",
            cart: "Cart",
            categories: "Categories",
            all: "All",
            womens: "Women's Clothing",
            mens: "Men's Clothing",
            jewelery: "Jewelery",
            electronics: "Electronics",
            catalogTitle: "Product Catalog",
            productDetails: "Product Details",
            cartTitle: "🛒 Shopping Cart",
            total: "Total",
            checkout: "Checkout 💳",
            paymentGateway: "💳 Payment Gateway",
            fullName: "Full Name",
            cardNumber: "Card Number",
            expiryDate: "Expiry Date",
            cvv: "Security Code",
            payNow: "Pay Now ✅",
            socialMedia: "Social Media",
            seeMore: "See more",
            addToCart: "Add to Cart 🛒",
            quantity: "Quantity",
            emptyCart: "Your cart is empty.",
            paymentSuccess: "✅ Payment successful! Your ticket is downloading.",
            paymentError: "Please fill out all payment fields.",
            slogan: "The best offers without leaving home"
        }
    };

    function setLanguage(lang) {
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (translations[lang][key]) {
                element.textContent = translations[lang][key];
            }
        });
        translateBtn.textContent = translations[lang].translateTo;
        currentLang = lang;
        // Re-render the catalog title after language change
        const currentCategory = document.querySelector('.dropdown-item.active')?.dataset.category || 'all';
        filterAndRenderProducts(currentCategory, false);
    }

    translateBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const newLang = currentLang === 'es' ? 'en' : 'es';
        setLanguage(newLang);
    });

    // --- Category Filter Logic ---
    document.querySelectorAll('.dropdown-item[data-category]').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.dataset.category;
            filterAndRenderProducts(category);
        });
    });

    // Fetch products from API
    async function fetchProducts() {
        try {
            const response = await fetch('https://fakestoreapi.com/products');
            const apiProducts = await response.json();
            allProducts = apiProducts;
            setLanguage(currentLang); // Set initial language
            filterAndRenderProducts('all');
            updateCart();
        } catch (error) {
            console.error('Error fetching products:', error);
            productCatalog.innerHTML = '<p class="text-danger">No se pudieron cargar los productos.</p>';
        }
    }

    // Filter and Render products
    function filterAndRenderProducts(category, setActive = true) {
        let productsToRender = [];
        let titleKey = "catalogTitle";

        if (category === 'all') {
            productsToRender = allProducts;
        } else {
            productsToRender = allProducts.filter(p => p.category === category);
            if (category === "women's clothing") titleKey = "womens";
            else if (category === "men's clothing") titleKey = "mens";
            else if (category === "jewelery") titleKey = "jewelery";
            else if (category === "electronics") titleKey = "electronics";
        }
        
        document.getElementById('catalog-title').textContent = translations[currentLang][titleKey];
        
        if(setActive) {
            document.querySelectorAll('.dropdown-item[data-category]').forEach(item => item.classList.remove('active'));
            document.querySelector(`.dropdown-item[data-category="${category}"]`).classList.add('active');
        }

        renderProducts(productsToRender);
    }

    // Render products in the catalog
    function renderProducts(products) {
        productCatalog.innerHTML = '';
        products.forEach(product => {
            const productCard = `
                <div class="col-md-4 col-lg-3">
                    <div class="card product-card h-100">
                        <img src="${product.image}" class="card-img-top" alt="${product.title}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${product.title}</h5>
                            <p class="card-text">${product.description.substring(0, 100)}...</p>
                            <p class="fs-4 fw-bold text-end">$${product.price.toFixed(2)}</p>
                            <button class="btn btn-primary mt-auto" onclick="showProductDetails(${product.id})">${translations[currentLang].seeMore}</button>
                        </div>
                    </div>
                </div>
            `;
            productCatalog.innerHTML += productCard;
        });
    }

    // Show product details in modal
    window.showProductDetails = function(productId) {
        const product = allProducts.find(p => p.id === productId);
        productModalBody.innerHTML = `
            <div class="row">
                <div class="col-md-6 text-center">
                    <img src="${product.image}" class="img-fluid" alt="${product.title}">
                </div>
                <div class="col-md-6">
                    <h3>${product.title}</h3>
                    <p><span class="badge bg-secondary">${product.category}</span></p>
                    <p>${product.description}</p>
                    <p class="fs-3 fw-bold">$${product.price.toFixed(2)}</p>
                    <div class="d-flex align-items-center">
                        <label for="product-quantity-${product.id}" class="me-2">${translations[currentLang].quantity}:</label>
                        <input type="number" class="form-control me-2" value="1" min="1" id="product-quantity-${product.id}" style="width: 70px;">
                        <button class="btn btn-success" onclick="addToCart(${product.id})">${translations[currentLang].addToCart}</button>
                    </div>
                </div>
            </div>
        `;
        productModal.show();
    }

    // Add product to cart
    window.addToCart = function(productId) {
        const quantityInput = document.getElementById(`product-quantity-${product.id}`);
        const quantity = parseInt(quantityInput.value);
        const product = allProducts.find(p => p.id === productId);

        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({ ...product, quantity });
        }
        
        updateCart();
        productModal.hide();
        cartOffcanvas.show();
    }

    // Update cart UI and localStorage
    function updateCart() {
        cartItemsContainer.innerHTML = '';
        let total = 0;
        let totalItems = 0;

        cart.forEach(item => {
            const cartItem = `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.title}">
                    <div class="flex-grow-1 ms-3">
                        <p class="mb-0">${item.title}</p>
                        <p class="mb-0">${translations[currentLang].quantity}: ${item.quantity} x $${item.price.toFixed(2)}</p>
                    </div>
                    <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
                </div>
            `;
            cartItemsContainer.innerHTML += cartItem;
            total += item.price * item.quantity;
            totalItems += item.quantity;
        });

        cartTotal.textContent = `$${total.toFixed(2)}`;
        cartCount.textContent = totalItems;
        localStorage.setItem('cart', JSON.stringify(cart));
    }
    
    // Remove item from cart
    window.removeFromCart = function(productId) {
        cart = cart.filter(item => item.id !== productId);
        updateCart();
    }

    // Checkout button
    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (cart.length === 0) {
            alert(translations[currentLang].emptyCart);
            return;
        }
        cartOffcanvas.hide();
        paymentModal.show();
    });

    // Handle payment form submission
    document.getElementById('payment-form').addEventListener('submit', function(event) {
        event.preventDefault();
        const fullName = document.getElementById('fullName').value;
        
        if (!fullName || !document.getElementById('cardNumber').value || !document.getElementById('expiryDate').value || !document.getElementById('cvv').value) {
            alert(translations[currentLang].paymentError);
            return;
        }

        generatePDF(fullName);
        
        paymentModal.hide();
        alert(translations[currentLang].paymentSuccess);
        
        cart = [];
        updateCart();
    });

    // Generate PDF ticket
    function generatePDF(customerName) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: [58, 150]
        });

        doc.setFont('monospace');
        doc.setFontSize(8);
        
        const storeName = "Anthony Boutique";
        const date = new Date().toLocaleString();
        let y = 10;

        doc.text(storeName, doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
        y += 5;
        doc.text("-------------------------", doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
        y += 5;
        doc.text(`Fecha: ${date}`, 5, y);
        y += 5;
        doc.text(`Cliente: ${customerName}`, 5, y);
        y += 5;
        doc.text("-------------------------", doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
        y += 8;

        doc.text("Producto      Cant  Precio", 5, y);
        y += 3;
        doc.text("-------------------------", doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
        y += 5;

        let total = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            const title = item.title.substring(0, 12);
            doc.text(`${title.padEnd(12)} ${item.quantity.toString().padStart(4)}  $${itemTotal.toFixed(2).padStart(6)}`, 5, y);
            y += 5;
            total += itemTotal;
        });
        
        y += 5;
        doc.text("-------------------------", doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });
        y += 5;
        doc.text(`TOTAL: $${total.toFixed(2)}`, doc.internal.pageSize.getWidth() - 5, y, { align: 'right' });
        y += 8;
        doc.text("¡Gracias por su compra!", doc.internal.pageSize.getWidth() / 2, y, { align: 'center' });

        doc.save('ticket-compra.pdf');
    }

    // Initial Load
    fetchProducts();

    // --- Theme Switcher Logic ---
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('theme-sepia');
        
        // Save theme preference to localStorage
        if (document.body.classList.contains('theme-sepia')) {
            localStorage.setItem('theme', 'sepia');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });

    // Apply saved theme on load
    function applySavedTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'sepia') {
            document.body.classList.add('theme-sepia');
        }
    }

    applySavedTheme();
    // --- End Theme Switcher Logic ---
});
