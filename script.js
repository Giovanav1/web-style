document.addEventListener('DOMContentLoaded', () => {
    // --- Data: Array de Produtos da Home ---
    let products = [
        { 
            id: 1, 
            name: "Vestido Drapeado", 
            category: "Vestidos", 
            price: 1290, 
            image: "imagens/vestidodrapeadooliva.png", 
            imageHover: "imagens/vestidodrapeadosalvia.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Oliva", "Terra Cota"], 
            colorImages: {
                "Oliva": "imagens/vestidodrapeadooliva.png",
                "Sálvia": "imagens/vestidodrapeadosalvia.png"
            },
            date: "2026-09-01" 
        },
        { 
            id: 2, 
            name: "Camisa", 
            category: "Casual", 
            price: 590, 
            image: "imagens/camisa.png", 
            imageHover: "imagens/camisabranca.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Azul", "Branco"], 
            colorImages: {
                "Grey": "imagens/camisa.png",
                "White": "imagens/camisabranca.png"
            },
            date: "2026-09-10" 
        },
        { 
            id: 3, 
            name: "Blusa de Renda Floral", 
            category: "Casual", 
            price: 650, 
            image: "imagens/blusarenda.png", 
            imageHover: "imagens/blusarendaazul.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Branco", "Azul"], 
            colorImages: {
                "Black": "imagens/blusarenda.png",
                "Azul": "imagens/blusarendaazul.png"
            },
            date: "2026-08-20" 
        },
        { 
            id: 4, 
            name: "Blazer com faixa", 
            category: "Social", 
            price: 1650, 
            image: "imagens/blazercomfaixa.png", 
            imageHover: "imagens/blazercomfaixabranco.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Terra Cota", "Areia"], 
            colorImages: {
                "Terra Cota": "imagens/blazercomfaixa.png",
                "Areia": "imagens/blazercomfaixabranco.png"
            },
            date: "2026-09-15" 
        },
        { 
            id: 5, 
            name: "Vestido Longo", 
            category: "Shirts", 
            price: 320, 
            image: "imagens/vestidolongoazul.png", 
            imageHover: "imagens/vestidolongoazul.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Azul"], 
            colorImages: {
                "Azul": "imagens/vestidolongoazul.png"
            },
            date: "2026-07-11" 
        },
        { 
            id: 6, 
            name: "Calça Pantalona", 
            category: "Social", 
            price: 1100, 
            image: "imagens/calcaareia.png", 
            imageHover: "imagens/calcaverdeoliva.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Areia", "Oliva"], 
            colorImages: {
                "Areia": "imagens/calcaareia.png",
                "Oliva": "imagens/calcaverdeoliva.png"
            },
            date: "2026-09-25" 
        }
    ];

    // Disponibiliza o array para acesso global
    window.products = products;

    // --- State ---
    let cart = [];
    let itensSelecionados = new Set();
    let wishlist = [];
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
            menuConta.hidden = !menuConta.hidden;
        });

        document.addEventListener('click', (event) => {
            if (!menuConta.contains(event.target) && !botaoConta.contains(event.target)) {
                menuConta.hidden = true;
            }
        });
    }

    // --- Sair da Conta ---
    if (botaoSair) {
        botaoSair.addEventListener('click', () => {
            sessionStorage.removeItem('token');
            wishlist = [];
            cart = [];
            itensSelecionados.clear();
            updateCartUI();
            if (menuConta) menuConta.hidden = true;
            window.location.href = 'index.html';
        });
    }

    const productGrid = document.getElementById('product-grid');
    const cartCount = document.getElementById('cart-count');
    const cartDrawerCount = document.getElementById('cart-drawer-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSubtotal = document.getElementById('cart-subtotal');
    const botaoFinalizarCompra = document.getElementById('btn-finalizar-compra');

    if (botaoFinalizarCompra) {
        botaoFinalizarCompra.addEventListener('click', async () => {
            const token = sessionStorage.getItem('token');
            if (!token) {
                sessionStorage.setItem('paginaDestino', 'index.html');
                window.location.href = 'login.html';
                return;
            }

            if (cart.length === 0) {
                showToast('Seu carrinho está vazio!');
                return;
            }
            if (itensSelecionados.size === 0) {
                showToast('Selecione pelo menos um produto para finalizar!');
                return;
            }

            botaoFinalizarCompra.disabled = true;
            botaoFinalizarCompra.textContent = 'Finalizando...';
            let pedidoCriado = false;

            try {
                const resposta = await fetch('http://localhost:5154/api/pedidos/finalizar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        itensCarrinhoIds: [...itensSelecionados]
                    })
                });

                if (resposta.status === 401) {
                    sessionStorage.removeItem('token');
                    window.location.href = 'login.html';
                    return;
                }

                const dados = await resposta.json();
                if (!resposta.ok) {
                    throw new Error(dados.mensagem || 'Erro ao finalizar pedido.');
                }

                pedidoCriado = true;
                sessionStorage.setItem('abrirPagamentoAutomatico', String(dados.id));
                window.location.href = 'meus-pedidos.html';

            } catch (erro) {
                console.error('Erro ao finalizar pedido:', erro);
                if (!pedidoCriado) {
                    showToast('Não foi possível finalizar: ' + erro.message);
                }
            } finally {
                if (!pedidoCriado) {
                    botaoFinalizarCompra.disabled = false;
                    botaoFinalizarCompra.textContent = 'Finalizar compra';
                }
            }
        });
    }

    // Drawers e Modais
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const modalOverlay = document.getElementById('modal-overlay');
    const quickModal = document.getElementById('quick-view-modal');
    const toastEl = document.getElementById('toast');

    
    // --- Navbar & Scroll ---
    window.addEventListener('scroll', () => {
        if (navbar) {
            // Se NÃO estiver na Home, a navbar permanece sempre fixa com a classe scrolled
            if (!isHomePageCheck) {
                navbar.classList.add('scrolled');
            } else {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            }
        }

        requestAnimationFrame(() => {
            if (heroBg && window.scrollY < window.innerHeight) {
                heroBg.style.transform = `translateY(${window.scrollY * 0.4}px) scale(${1 + window.scrollY * 0.0003})`;
            }
        });
    });

    // --- Menu Mobile ---
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const closeMobileBtn = document.getElementById('close-mobile-menu');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => mobileMenu.classList.add('active'));
    }
    if (closeMobileBtn && mobileMenu) {
        closeMobileBtn.addEventListener('click', () => mobileMenu.classList.remove('active'));
    }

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

    // --- Mapeamento de Cores para Hexadecimal ---
    function getColorHex(colorName) {
        const name = (colorName || '').toLowerCase();
        if (name.includes('oliva')) return '#556b2f';
        if (name.includes('sálvia') || name.includes('salvia')) return '#87a96b';
        if (name.includes('terra cota') || name.includes('terracota') || name.includes('terra')) return '#E35336';
        if (name.includes('white') || name.includes('branco')) return '#ffffff';
        if (name.includes('grey') || name.includes('cinza')) return '#888888';
        if (name.includes('black') || name.includes('preto')) return '#111111';
        if (name.includes('areia')) return '#d8c3a5';
        if (name.includes('camel') || name.includes('caramelo')) return '#c19a6b';
        if (name.includes('azul')) return '#2b4c7e';
        return '#cccccc';
    }

    // --- Alterar Imagem por Cor no Card ---
    window.changeProductColorImage = (event, productId, colorName, newImgSrc) => {
        event.stopPropagation();
        const card = document.getElementById(`prod-card-${productId}`);
        if (!card) return;

        const mainImg = card.querySelector('.img-default');
        if (mainImg && newImgSrc) {
            mainImg.src = newImgSrc;
        }

        const dots = card.querySelectorAll('.color-dot');
        dots.forEach(dot => dot.classList.remove('active'));
        event.currentTarget.classList.add('active');
    };

    // --- Renderizar Produtos na Home ---
    function renderProducts(items) {
        if (!productGrid) return;
        productGrid.innerHTML = '';
        if (!items || items.length === 0) {
            productGrid.innerHTML = '<p style="text-align:center; grid-column:1/-1;">Nenhum produto encontrado com os filtros selecionados.</p>';
            return;
        }

        items.forEach(product => {
            const isWished = wishlist.includes(product.id);
            const card = document.createElement('div');
            card.className = 'product-card reveal fade-in active';
            card.id = `prod-card-${product.id}`;

            const imgSrc = product.image || product.imagem || 'imagens/placeholder.png';
            const imgHoverSrc = product.imageHover || imgSrc;
            const productName = product.name || product.nome || 'Produto';
            const productPrice = typeof product.price === 'number' ? product.price : (product.preco || 0);

            let colorDotsHTML = '';
            if (product.colors && product.colors.length > 0) {
                colorDotsHTML = `
                    <div class="product-colors" onclick="event.stopPropagation()">
                        ${product.colors.map((color, index) => {
                            const swatchImg = product.colorImages && product.colorImages[color] 
                                ? product.colorImages[color] 
                                : imgSrc;
                            const hex = getColorHex(color);
                            return `
                                <button 
                                    class="color-dot ${index === 0 ? 'active' : ''}" 
                                    style="background-color: ${hex};" 
                                    title="${color}"
                                    onclick="changeProductColorImage(event, ${product.id}, '${color}', '${swatchImg}')">
                                </button>
                            `;
                        }).join('')}
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="product-image" onclick="openQuickView(${product.id})">
                    <img src="${imgSrc}" alt="${productName}" class="img-default" loading="lazy">
                    <img src="${imgHoverSrc}" alt="${productName} Hover" class="img-hover" loading="lazy">
                    <button class="wishlist-btn ${isWished ? 'active' : ''}" onclick="toggleWishlist(event, ${product.id})" aria-label="Favoritar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    </button>
                    <div class="product-actions">
                        <button onclick="event.stopPropagation(); openQuickView(${product.id})">Visualização Rápida</button>
                        <button onclick="event.stopPropagation(); quickAddToCart(${product.id})">Adicionar Rápido</button>
                    </div>
                </div>
                <div class="product-info" onclick="openQuickView(${product.id})">
                    <h3>${productName}</h3>
                    <p class="product-price">R$ ${productPrice.toFixed(2)}</p>
                    ${colorDotsHTML}
                </div>
            `;
            productGrid.appendChild(card);
        });
    }

    // --- Filtros e Ordenação ---
    const filterCat = document.getElementById('filter-category');
    const filterCol = document.getElementById('filter-color');
    const filterPri = document.getElementById('filter-price');
    const sortProd = document.getElementById('sort-products');

    function applyFilters() {
        let filtered = [...products];

        if (filterCat) {
            const cat = filterCat.value;
            if (cat !== 'all') filtered = filtered.filter(p => p.category === cat);
        }

        if (filterCol) {
            const col = filterCol.value;
            if (col !== 'all') filtered = filtered.filter(p => p.colors && p.colors.includes(col));
        }

        if (filterPri) {
            const pri = filterPri.value;
            if (pri !== 'all') {
                if (pri === '0-500') filtered = filtered.filter(p => p.price <= 500);
                if (pri === '500-1000') filtered = filtered.filter(p => p.price > 500 && p.price <= 1000);
                if (pri === '1000+') filtered = filtered.filter(p => p.price > 1000);
            }
        }

        if (sortProd) {
            const sort = sortProd.value;
            if (sort === 'price-low') filtered.sort((a, b) => a.price - b.price);
            else if (sort === 'price-high') filtered.sort((a, b) => b.price - a.price);
            else if (sort === 'newest') filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        }

        renderProducts(filtered);
    }

    // Checa se está na página Home
    const pathname = window.location.pathname.toLowerCase();
    const isHomePageCheck = !pathname.includes('catalogo.html') && 
                            !pathname.includes('sale.html') && 
                            !pathname.includes('favoritos.html') && 
                            !pathname.includes('meus-pedidos.html') && 
                            (pathname.endsWith('index.html') || pathname.endsWith('/') || pathname === '');
    if (isHomePageCheck) {
        [filterCat, filterCol, filterPri, sortProd].forEach(el => {
            if (el) el.addEventListener('change', applyFilters);
        });
    }

    window.selecionarItemCarrinho = (itemId, marcado) => {
        if (marcado) {
            itensSelecionados.add(Number(itemId));
        } else {
            itensSelecionados.delete(Number(itemId));
        }
        updateCartUI();
    };

    window.selecionarTodosCarrinho = (marcado) => {
        if (marcado) {
            cart.forEach(item => {
                itensSelecionados.add(item.itemCarrinhoId);
            });
        } else {
            itensSelecionados.clear();
        }
        updateCartUI();
    };

    function updateCartUI() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

        const subtotal = cart
            .filter(item => itensSelecionados.has(item.itemCarrinhoId))
            .reduce((sum, item) => sum + (item.price * item.quantity), 0);

        if (cartCount) cartCount.textContent = totalItems;
        if (cartDrawerCount) cartDrawerCount.textContent = totalItems;
        if (cartSubtotal) cartSubtotal.textContent = `R$ ${subtotal.toFixed(2)}`;

        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p>Seu carrinho está vazio.</p>';
        } else {
            const todosMarcados = cart.length > 0 && cart.every(item => itensSelecionados.has(item.itemCarrinhoId));

            cartItemsContainer.innerHTML = `
                <div class="selecionar-todos-carrinho" style="margin-bottom: 1rem;">
                    <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                        <input type="checkbox" ${todosMarcados ? 'checked' : ''} onchange="selecionarTodosCarrinho(this.checked)">
                        Selecionar todos
                    </label>
                </div>
            `;

            cart.forEach(item => {
                const itemImg = item.image || item.imagem || 'imagens/placeholder.png';
                const itemName = item.name || item.nome || 'Produto';

                const div = document.createElement('div');
                div.className = 'cart-item';
                div.innerHTML = `
                    <input type="checkbox" class="checkbox-carrinho" ${itensSelecionados.has(item.itemCarrinhoId) ? 'checked' : ''} onchange="selecionarItemCarrinho(${item.itemCarrinhoId}, this.checked)" aria-label="Selecionar ${itemName} para pagamento">
                    <img src="${itemImg}" alt="${itemName}">
                    <div class="cart-item-info">
                        <h4>${itemName}</h4>
                        <p>Tamanho: ${item.size}</p>
                        <p>R$ ${item.price.toFixed(2)}</p>
                        <div class="cart-controls">
                            <button onclick="updateQuantity('${item.cartId}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity('${item.cartId}', 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="removeFromCart('${item.cartId}')">Remover</button>
                    </div>
                `;
                cartItemsContainer.appendChild(div);
            });
        }
        localStorage.setItem('aura_cart', JSON.stringify(cart));
    }

    window.quickAddToCart = (productId) => {
        openQuickView(productId);
    };

    async function addToCart(product, size, color = product.colors?.[0] || '') {
        if (!product) return;

        const token = sessionStorage.getItem('token');
        if (!token) {
            alert('Você precisa fazer login para adicionar produtos!');
            window.location.href = 'login.html';
            return;
        }

        try {
            const resposta = await fetch('http://localhost:5154/api/carrinho', {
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
            });

            if (resposta.status === 401) {
                alert('Sua sessão expirou. Faça login novamente.');
                sessionStorage.removeItem('token');
                window.location.href = 'login.html';
                return;
            }

            if (!resposta.ok) {
                throw new Error(`Erro ao adicionar produto: ${resposta.status}`);
            }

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
            const resposta = await fetch(`http://localhost:5154/api/carrinho/${item.itemCarrinhoId}?quantidade=${novaQuantidade}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (resposta.status === 401) {
                sessionStorage.removeItem('token');
                window.location.href = 'login.html';
                return;
            }

            if (!resposta.ok) {
                throw new Error(`Erro ao atualizar quantidade: ${resposta.status}`);
            }

            await carregarCarrinho();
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
            const resposta = await fetch(`http://localhost:5154/api/carrinho/${item.itemCarrinhoId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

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
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.add('active');
            cartOverlay.classList.add('active');
        }
    }

    if (sessionStorage.getItem('abrirCarrinhoAutomatico') === 'sim') {
        sessionStorage.removeItem('abrirCarrinhoAutomatico');
        openCart();
    }

    function closeCart() {
        if (cartDrawer && cartOverlay) {
            cartDrawer.classList.remove('active');
            cartOverlay.classList.remove('active');
        }
    }

    const navCartBtn = document.getElementById('nav-cart');
    const closeCartBtn = document.getElementById('close-cart');

    if (navCartBtn) navCartBtn.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // --- Wishlist Functionality ---
    window.toggleWishlist = async (event, productId) => {
        event.stopPropagation();
        const token = sessionStorage.getItem('token');

        if (!token) {
            alert('Faça login para adicionar produtos aos favoritos.');
            window.location.href = 'login.html';
            return;
        }

        const jaFavoritado = wishlist.includes(productId);

        try {
            const resposta = await fetch(`http://localhost:5154/api/favoritos/${productId}`, {
                method: jaFavoritado ? 'DELETE' : 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (resposta.status === 401) {
                sessionStorage.removeItem('token');
                alert('Sua sessão expirou. Faça login novamente.');
                window.location.href = 'login.html';
                return;
            }

            if (!resposta.ok) {
                throw new Error(`Erro na API: ${resposta.status}`);
            }

            if (jaFavoritado) {
                wishlist = wishlist.filter(id => id !== productId);
                showToast('Produto removido dos favoritos!');
            } else {
                wishlist.push(productId);
                showToast('Produto adicionado aos favoritos!');
            }

            window.wishlist = wishlist;

            if (isHomePageCheck) {
                applyFilters();
            } else if (typeof applyCatalogFilters === 'function') {
                applyCatalogFilters();
            }

            await atualizarContadorFavoritos();

        } catch (erro) {
            console.error('Erro ao atualizar favoritos:', erro);
            alert('Não foi possível atualizar seus favoritos.');
        }
    };

    async function carregarFavoritos() {
        const token = sessionStorage.getItem('token');
        if (!token) {
            wishlist = [];
            window.wishlist = wishlist;
            if (isHomePageCheck) applyFilters();
            return;
        }

        try {
            const resposta = await fetch('http://localhost:5154/api/favoritos', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (resposta.status === 401) {
                sessionStorage.removeItem('token');
                wishlist = [];
                window.wishlist = wishlist;
                if (isHomePageCheck) applyFilters();
                return;
            }

            if (!resposta.ok) {
                throw new Error(`Erro HTTP: ${resposta.status}`);
            }

            const dados = await resposta.json();
            wishlist = dados.map(favorito => favorito.produto ? favorito.produto.id : favorito.produtoId);
            window.wishlist = wishlist;

            if (isHomePageCheck) applyFilters();

        } catch (erro) {
            console.error('Erro ao carregar favoritos:', erro);
        }
    }

    // --- Quick View Modal ---
    window.openQuickView = (productId) => {
        const currentProducts = window.products || products;
        currentQuickViewProduct = currentProducts.find(p => p.id === productId) || products.find(p => p.id === productId);
        
        if (!currentQuickViewProduct) return;

        const sizes = currentQuickViewProduct.sizes || ["P", "M", "G"];
        const colors = currentQuickViewProduct.colors || ["Única"];
        const imgSrc = currentQuickViewProduct.image || currentQuickViewProduct.imagem || 'imagens/placeholder.png';
        const productName = currentQuickViewProduct.name || currentQuickViewProduct.nome || 'Produto';
        const productPrice = typeof currentQuickViewProduct.price === 'number' ? currentQuickViewProduct.price : (currentQuickViewProduct.preco || 0);

        selectedSize = sizes[0];

        const content = document.getElementById('quick-view-content');
        if (content) {
            content.innerHTML = `
                <div class="quick-view-grid">
                    <div class="quick-view-img">
                        <img id="quick-view-main-img" src="${imgSrc}" alt="${productName}">
                    </div>
                    <div class="quick-view-info">
                        <h2>${productName}</h2>
                        <p class="quick-view-price">R$ ${productPrice.toFixed(2)}</p>

                        <div class="options-group">
                            <h4>Tamanho</h4>
                            <div class="size-btns">
                                ${sizes.map(size => `
                                    <button class="size-btn ${size === selectedSize ? 'selected' : ''}" onclick="selectSize('${size}')">${size}</button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="options-group">
                            <h4>Cor</h4>
                            <select id="quick-view-color" class="quick-view-color" onchange="changeQuickViewImage(this.value)" style="padding: 0.5rem; width: 100%;">
                                ${colors.map(cor => `
                                    <option value="${cor}">${cor}</option>
                                `).join('')}
                            </select>
                        </div>

                        <button class="btn btn-primary w-100" onclick="addQuickViewToCart()">ADICIONAR AO CARRINHO</button>
                        <p style="margin-top: 1.5rem; font-size: 0.875rem; color: var(--color-grey);">Frete grátis para compras acima de R$ 500. Devolução garantida em até 30 dias.</p>
                    </div>
                </div>
            `;
        }

        if (quickModal && modalOverlay) {
            quickModal.classList.add('active');
            modalOverlay.classList.add('active');
        }
    };

    window.changeQuickViewImage = (selectedColor) => {
        if (!currentQuickViewProduct) return;
        const mainImg = document.getElementById('quick-view-main-img');
        if (mainImg && currentQuickViewProduct.colorImages && currentQuickViewProduct.colorImages[selectedColor]) {
            mainImg.src = currentQuickViewProduct.colorImages[selectedColor];
        }
    };

    window.selectSize = (size) => {
        selectedSize = size;
        document.querySelectorAll('.size-btn').forEach(btn => {
            btn.classList.toggle('selected', btn.innerText === size);
        });
    };

    window.addQuickViewToCart = () => {
        if (currentQuickViewProduct && selectedSize) {
            const corElem = document.getElementById('quick-view-color');
            const corSelecionada = corElem ? corElem.value : (currentQuickViewProduct.colors?.[0] || '');

            addToCart(currentQuickViewProduct, selectedSize, corSelecionada);
            closeModal();
        }
    };

    function closeModal() {
        if (quickModal && modalOverlay) {
            quickModal.classList.remove('active');
            modalOverlay.classList.remove('active');
        }
    }

    const closeModalBtn = document.getElementById('close-modal');
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

    // --- Newsletter Validation ---
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = document.getElementById('newsletter-email');
            const msg = document.getElementById('newsletter-msg');

            if (emailInput && emailInput.value) {
                if (msg) {
                    msg.textContent = "Obrigado por se inscrever na WEB STYLE.";
                    msg.style.color = "var(--color-black)";
                    setTimeout(() => msg.textContent = '', 4000);
                }
                emailInput.value = '';
            }
        });
    }

    // --- Toast Notification ---
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        setTimeout(() => {
            toastEl.classList.remove('show');
        }, 3000);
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
            const resposta = await fetch('http://localhost:5154/api/carrinho', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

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

            cart = dados.itens.map(item => {
                const prod = item.produto || {};
                return {
                    id: item.produtoId,
                    itemCarrinhoId: item.id,
                    name: prod.nome || item.nome || 'Produto',
                    price: prod.preco || item.preco || 0,
                    image: prod.imagem || item.imagem || 'imagens/placeholder.png',
                    size: item.tamanho,
                    color: item.cor,
                    quantity: item.quantidade,
                    cartId: `${item.produtoId}-${item.tamanho}-${item.cor}`
                };
            });

            updateCartUI();

        } catch (erro) {
            console.error('Erro ao carregar carrinho:', erro);
        }
    }

    // --- Inicialização com Verificação de Página ---
    if (isHomePageCheck) {
        renderProducts(products);
    }

    updateCartUI();
    carregarCarrinho();
    carregarFavoritos();
});

async function atualizarContadorFavoritos() {
    const contador = document.getElementById('wishlist-count');
    const token = sessionStorage.getItem('token');

    if (!contador) return;

    if (!token) {
        contador.textContent = '0';
        return;
    }

    try {
        const resposta = await fetch('http://localhost:5154/api/favoritos', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error('Erro ao buscar favoritos');
        }

        const favoritos = await resposta.json();
        contador.textContent = favoritos.length;

    } catch (erro) {
        console.error('Erro ao atualizar favoritos:', erro);
    }
}

atualizarContadorFavoritos();
