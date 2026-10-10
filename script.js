document.addEventListener('DOMContentLoaded', () => {
    // --- Data: Products Array ---
    let products = [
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

// --- Botão de Conta e Menu ---
const botaoConta = document.getElementById('nav-account');
const menuConta = document.getElementById('menu-conta');
const botaoSair = document.getElementById('btn-sair');

if (botaoConta && menuConta) {

    botaoConta.addEventListener('click', () => {

        const token = sessionStorage.getItem('token');

        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        // Abre ou fecha o menu
        menuConta.hidden = !menuConta.hidden;
    });

    // Fecha o menu ao clicar fora dele
    document.addEventListener('click', (event) => {
        if (
            !menuConta.contains(event.target) &&
            !botaoConta.contains(event.target)
        ) {
            menuConta.hidden = true;
        }
    });
}

// --- Sair da Conta ---
if (botaoSair) {
    botaoSair.addEventListener('click', () => {

        sessionStorage.removeItem('token');

        // Limpa os itens exibidos do usuário anterior
        cart = [];
        updateCartUI();

        menuConta.hidden = true;

        alert('Você saiu da sua conta!');
        window.location.href = 'login.html';
    });
}


    const productGrid = document.getElementById('product-grid');
    const cartCount = document.getElementById('cart-count');
    const cartDrawerCount = document.getElementById('cart-drawer-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const botaoFinalizarCompra = document.getElementById('btn-finalizar-compra');
    console.log('Botão finalizar encontrado:', botaoFinalizarCompra !== null);

    if (botaoFinalizarCompra) {
    botaoFinalizarCompra.addEventListener('click', async () => {

        const token = sessionStorage.getItem('token');

        if (!token) {
            alert('Faça login para finalizar sua compra.');
            window.location.href = 'login.html';
            return;
        }

        if (cart.length === 0) {
            alert('Seu carrinho está vazio!');
            return;
        }

        const confirmar = confirm('Deseja confirmar seu pedido?');

        if (!confirmar) return;

        botaoFinalizarCompra.disabled = true;

        try {
            const resposta = await fetch(
                'http://localhost:5154/api/pedidos/finalizar',
                {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (resposta.status === 401) {
                sessionStorage.removeItem('token');
                alert('Sua sessão expirou. Faça login novamente.');
                window.location.href = 'login.html';
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem || 'Erro ao finalizar pedido.'
                );
            }

            await carregarCarrinho();

            alert(
                `Pedido nº ${dados.id} realizado com sucesso!\n` +
                `Total: R$ ${Number(dados.valorTotal).toFixed(2)}\n` +
                `Status: ${dados.status}`
            );

            console.log('Pedido registrado no SQL Server:', dados);

        } catch (erro) {
            console.error('Erro ao finalizar pedido:', erro);
            alert('Não foi possível finalizar: ' + erro.message);
        } finally {
            botaoFinalizarCompra.disabled = false;
        }
    });
}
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

    async function addToCart(product, size) {
    if (!product) return;

    const token = sessionStorage.getItem('token');

    if (!token) {
        alert('Você precisa fazer login para adicionar produtos!');
        window.location.href = 'login.html';
        return;
    }

    const color = product.colors?.[0] || '';

    try {
        const resposta = await fetch(
            'http://localhost:5154/api/carrinho',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    produtoId: product.id,
                    quantidade: 1,
                    tamanho: size,
                    cor: color
                })
            }
        );

        if (resposta.status === 401) {
            alert('Sua sessão expirou. Faça login novamente.');
            sessionStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error(`Erro ao adicionar produto: ${resposta.status}`);
        }

        const dados = await resposta.json();

        console.log('Produto salvo no SQL Server:', dados);

await carregarCarrinho();

showToast('Produto adicionado ao carrinho!');
openCart();

    } catch (erro) {
        console.error('Erro ao adicionar produto:', erro);
        alert('Não foi possível adicionar o produto. Tente novamente.');
    }
}

    window.updateQuantity = async (cartId, change) => {
    const item = cart.find(i => i.cartId === cartId);

    if (!item) return;

    const novaQuantidade = item.quantity + change;

    if (novaQuantidade <= 0) {
        await window.removeFromCart(cartId);
        return;
    }

    const token = sessionStorage.getItem('token');

    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const resposta = await fetch(
            `http://localhost:5154/api/carrinho/${item.itemCarrinhoId}?quantidade=${novaQuantidade}`,
            {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error(`Erro ao atualizar quantidade: ${resposta.status}`);
        }

        await carregarCarrinho();

        console.log('Quantidade atualizada no SQL Server!');
    } catch (erro) {
        console.error('Erro ao atualizar quantidade:', erro);
        alert('Não foi possível atualizar a quantidade.');
    }
};

    window.removeFromCart = async (cartId) => {
    const item = cart.find(i => i.cartId === cartId);
    if (!item) return;

    const token = sessionStorage.getItem('token');

    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    try {
        const resposta = await fetch(
            `http://localhost:5154/api/carrinho/${item.itemCarrinhoId}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error(`Erro: ${resposta.status}`);
        }

        await carregarCarrinho();

        showToast('Produto removido do carrinho!');

    } catch (erro) {
        console.error('Erro ao remover produto:', erro);
        alert('Não foi possível remover o produto.');
    }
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
// --- Carregar produtos do Backend ---
async function carregarProdutos() {
    try {
        const resposta = await fetch("http://localhost:5154/api/produtos");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar produtos");
        }

        const dados = await resposta.json();

        products = dados.map(produto => ({
            id: produto.id,
            name: produto.nome,
            category: produto.categoria,
            price: produto.preco,
            image: produto.imagem,
            imageHover: produto.imagemHover,
            sizes: produto.tamanhos,
            colors: produto.cores,
            date: produto.data
        }));

        renderProducts(products);

        console.log("Produtos carregados do SQL Server:", products);

    } catch (erro) {
        console.error("Erro ao conectar com o backend:", erro);
    }
}
// --- Carregar carrinho do SQL Server ---
async function carregarCarrinho() {
    const token = sessionStorage.getItem('token');

    if (!token) {
        cart = [];
        updateCartUI();
        return;
    }

    try {
        const resposta = await fetch(
            'http://localhost:5154/api/carrinho',
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            cart = [];
            updateCartUI();
            return;
        }

        if (!resposta.ok) {
            throw new Error(`Erro: ${resposta.status}`);
        }

        const dados = await resposta.json();

        cart = dados.itens.map(item => ({
            id: item.produtoId,
            itemCarrinhoId: item.id,
            name: item.produto.nome,
            price: item.produto.preco,
            image: item.produto.imagem,
            size: item.tamanho,
            color: item.cor,
            quantity: item.quantidade,
            cartId: `${item.produtoId}-${item.tamanho}-${item.cor}`
        }));

        updateCartUI();

        console.log('Carrinho sincronizado com o SQL Server:', cart);

    } catch (erro) {
        console.error('Erro ao carregar carrinho:', erro);
    }
}

// --- Initialization ---
renderProducts(products); // Mostra os produtos originais inicialmente
carregarProdutos();        // Atualiza com os produtos do backend
updateCartUI();
carregarCarrinho();
});