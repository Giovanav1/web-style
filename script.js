document.addEventListener('DOMContentLoaded', () => {
    // --- Data: Products Array ---
    const products = [
        { id: 1, name: "Oversized Wool Coat", category: "Outerwear", price: 1290, image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80", sizes: ["S", "M", "L"], colors: ["Black", "Camel"], date: "2026-09-01" },
        { id: 2, name: "Essential Cashmere Sweater", category: "Knitwear", price: 590, image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=600&q=80", sizes: ["XS", "S", "M", "L"], colors: ["Grey", "Black", "White"], date: "2026-09-10" },
        { id: 3, name: "Tailored Wide Leg Trousers", category: "Trousers", price: 650, image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1509631179647-0c120286ef5a?w=600&q=80", sizes: ["S", "M", "L"], colors: ["Black"], date: "2026-08-20" },
        { id: 4, name: "Minimal Leather Jacket", category: "Outerwear", price: 1850, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1520975954732-57dd22299614?w=600&q=80", sizes: ["M", "L", "XL"], colors: ["Black"], date: "2026-09-15" },
        { id: 5, name: "Signature Cotton Shirt", category: "Shirts", price: 320, image: "https://images.unsplash.com/photo-1596755094514-f87e32f8522b?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&q=80", sizes: ["S", "M", "L"], colors: ["White"], date: "2026-07-11" },
        { id: 6, name: "Structured Blazer", category: "Outerwear", price: 1100, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80", sizes: ["S", "M", "L"], colors: ["Camel", "Black"], date: "2026-09-25" }
    ];

    // --- State ---
    let cart = JSON.parse(localStorage.getItem('aura_cart')) || [];
    let wishlist = JSON.parse(localStorage.getItem('aura_wishlist')) || [];
    let currentQuickViewProduct = null;
    let selectedSize = '';

    // --- DOM Elements ---
    const navbar = document.getElementById('navbar');
    const heroBg = document.querySelector('.hero-bg');
    const productGrid = document.getElementById('product-grid');
    const cartCount = document.getElementById('cart-count');
    const cartDrawerCount = document.getElementById('cart-drawer-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSubtotal = document.getElementById('cart-subtotal');
    
    // Drawers/Modals
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const modalOverlay = document.getElementById('modal-overlay');
    const quickModal = document.getElementById('quick-view-modal');
    const toastEl = document.getElementById('toast');

    // --- Navbar & Scroll Effects ---
    window.addEventListener('scroll', () => {
        // Sticky Navbar
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Parallax Hero (RequestAnimationFrame for performance)
        requestAnimationFrame(() => {
            if (window.scrollY < window.innerHeight) {
                heroBg.style.transform = `translateY(${window.scrollY * 0.4}px) scale(${1 + window.scrollY * 0.0003})`;
            }
        });
    });

    // --- Mobile Menu ---
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.add('active');
    });
    document.getElementById('close-mobile-menu').addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.remove('active');
    });

    // --- Intersection Observer (Scroll Reveal) ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // --- Render Products ---
    function renderProducts(items) {
        productGrid.innerHTML = '';
        if (items.length === 0) {
            productGrid.innerHTML = '<p>No products found matching your criteria.</p>';
            return;
        }

        items.forEach(product => {
            const isWished = wishlist.includes(product.id);
            const card = document.createElement('div');
            card.className = 'product-card reveal fade-in active'; // Render immediately active if filtered
            card.innerHTML = `
                <div class="product-image" onclick="openQuickView(${product.id})">
                    <img src="${product.image}" alt="${product.name}" class="img-default" loading="lazy">
                    <img src="${product.imageHover}" alt="${product.name} Hover" class="img-hover" loading="lazy">
                    <button class="wishlist-btn ${isWished ? 'active' : ''}" onclick="toggleWishlist(event, ${product.id})" aria-label="Add to Wishlist">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    </button>
                    <div class="product-actions">
                        <button onclick="event.stopPropagation(); openQuickView(${product.id})">Quick View</button>
                        <button onclick="event.stopPropagation(); quickAddToCart(${product.id})">Quick Add</button>
                    </div>
                </div>
                <div class="product-info" onclick="openQuickView(${product.id})">
                    <h3>${product.name}</h3>
                    <p class="product-price">$${product.price.toFixed(2)}</p>
                </div>
            `;
            productGrid.appendChild(card);
        });
    }

    // --- Filters & Sorting ---
    const filterCat = document.getElementById('filter-category');
    const filterCol = document.getElementById('filter-color');
    const filterPri = document.getElementById('filter-price');
    const sortProd = document.getElementById('sort-products');

    function applyFilters() {
        let filtered = [...products];

        const cat = filterCat.value;
        if (cat !== 'all') filtered = filtered.filter(p => p.category === cat);

        const col = filterCol.value;
        if (col !== 'all') filtered = filtered.filter(p => p.colors.includes(col));

        const pri = filterPri.value;
        if (pri !== 'all') {
            if (pri === '0-500') filtered = filtered.filter(p => p.price <= 500);
            if (pri === '500-1000') filtered = filtered.filter(p => p.price > 500 && p.price <= 1000);
            if (pri === '1000+') filtered = filtered.filter(p => p.price > 1000);
        }

        const sort = sortProd.value;
        if (sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
        else if (sort === 'price-high') filtered.sort((a, b) => b.price - a.price);
        else if (sort === 'newest') filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

        renderProducts(filtered);
    }

    [filterCat, filterCol, filterPri, sortProd].forEach(el => el.addEventListener('change', applyFilters));

    // --- Cart Functionality ---
    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        cartCount.textContent = totalItems;
        cartDrawerCount.textContent = totalItems;
        cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;

        cartItemsContainer.innerHTML = '';
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        } else {
            cart.forEach(item => {
                const div = document.createElement('div');
                div.className = 'cart-item';
                div.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>Size: ${item.size}</p>
                        <p>$${item.price.toFixed(2)}</p>
                        <div class="cart-controls">
                            <button onclick="updateQuantity('${item.cartId}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity('${item.cartId}', 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="removeFromCart('${item.cartId}')">Remove</button>
                    </div>
                `;
                cartItemsContainer.appendChild(div);
            });
        }
        localStorage.setItem('aura_cart', JSON.stringify(cart));
    }

    window.quickAddToCart = (productId) => {
        const product = products.find(p => p.id === productId);
        addToCart(product, product.sizes[0]); // Default size
    };

    function addToCart(product, size) {
        const cartId = `${product.id}-${size}`;
        const existing = cart.find(item => item.cartId === cartId);
        
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, cartId, size, quantity: 1 });
        }
        
        updateCartUI();
        showToast('Added to cart');
        openCart();
    }

    window.updateQuantity = (cartId, change) => {
        const item = cart.find(i => i.cartId === cartId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(cartId);
            } else {
                updateCartUI();
            }
        }
    };

    window.removeFromCart = (cartId) => {
        cart = cart.filter(item => item.cartId !== cartId);
        updateCartUI();
    };

    function openCart() {
        cartDrawer.classList.add('active');
        cartOverlay.classList.add('active');
    }

    function closeCart() {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
    }

    document.getElementById('nav-cart').addEventListener('click', openCart);
    document.getElementById('close-cart').addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // --- Wishlist Functionality ---
    window.toggleWishlist = (event, productId) => {
        event.stopPropagation();
        const index = wishlist.indexOf(productId);
        if (index > -1) {
            wishlist.splice(index, 1);
            showToast('Removed from wishlist');
        } else {
            wishlist.push(productId);
            showToast('Added to wishlist');
        }
        localStorage.setItem('aura_wishlist', JSON.stringify(wishlist));
        applyFilters(); // Re-render to update heart icons
    };

    // --- Quick View Modal ---
    window.openQuickView = (productId) => {
        currentQuickViewProduct = products.find(p => p.id === productId);
        selectedSize = currentQuickViewProduct.sizes[0];
        
        const content = document.getElementById('quick-view-content');
        content.innerHTML = `
            <div class="quick-view-grid">
                <div class="quick-view-img">
                    <img src="${currentQuickViewProduct.image}" alt="${currentQuickViewProduct.name}">
                </div>
                <div class="quick-view-info">
                    <h2>${currentQuickViewProduct.name}</h2>
                    <p class="quick-view-price">$${currentQuickViewProduct.price.toFixed(2)}</p>
                    
                    <div class="options-group">
                        <h4>Size</h4>
                        <div class="size-btns">
                            ${currentQuickViewProduct.sizes.map(size => `
                                <button class="size-btn ${size === selectedSize ? 'selected' : ''}" onclick="selectSize('${size}')">${size}</button>
                            `).join('')}
                        </div>
                    </div>
                    <button class="btn btn-primary w-100" onclick="addQuickViewToCart()">ADD TO CART</button>
                    <p style="margin-top: 1.5rem; font-size: 0.875rem; color: var(--color-grey);">Free shipping on orders over $500. Complimentary returns within 30 days.</p>
                </div>
            </div>
        `;
        
        quickModal.classList.add('active');
        modalOverlay.classList.add('active');
    };

    window.selectSize = (size) => {
        selectedSize = size;
        document.querySelectorAll('.size-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.innerText === size);
        });
    };

    window.addQuickViewToCart = () => {
        if (currentQuickViewProduct && selectedSize) {
            addToCart(currentQuickViewProduct, selectedSize);
            closeModal();
        }
    };

    function closeModal() {
        quickModal.classList.remove('active');
        modalOverlay.classList.remove('active');
    }

    document.getElementById('close-modal').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);

    // --- Newsletter Validation ---
    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletter-email').value;
        const msg = document.getElementById('newsletter-msg');
        
        if (email) {
            msg.textContent = "Thank you for subscribing to AURA.";
            msg.style.color = "var(--color-black)";
            document.getElementById('newsletter-email').value = '';
            setTimeout(() => msg.textContent = '', 4000);
        }
    });

    // --- Toast Notification ---
    function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        setTimeout(() => {
            toastEl.classList.remove('show');
        }, 3000);
    }

    // --- Initialization ---
    renderProducts(products); // Initial render
    updateCartUI(); // Load cart
});