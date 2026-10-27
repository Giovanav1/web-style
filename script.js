// ========================================================================
// SCRIPT.JS - Lógica do Frontend da Loja WEB STYLE
// ========================================================================
// Este arquivo contém toda a lógica JavaScript do frontend:
// - Gerenciamento de produtos e filtros
// - Carrinho de compras
// - Autenticação (JWT)
// - Favoritos
// - Interação com a API via fetch()
// ========================================================================

// ========================================================================
// DOMContentLoaded EVENT
// ========================================================================
// addEventListener: Aguarda o evento de que o DOM foi carregado
// Isso garante que todos os elementos HTML existam antes de acessá-los
// Se tentarmos acessar elementos antes do DOMContentLoaded, retorna null
// ========================================================================
document.addEventListener('DOMContentLoaded', () => {
    // ========================================================================
    // DADOS: Array de Produtos
    // ========================================================================
    // products: Array de objetos que representa o catálogo de produtos
    // Cada produto tem: id, name, category, price, image, imageHover, sizes, colors, date
    // Obs: Em produção, esses dados viriam da API (backend)
    // ========================================================================
    let products = [
        { id: 1, name: "Oversized Wool Coat", category: "Outerwear", price: 1290, image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80", sizes: ["S", "M", "L"], colors: ["Black", "Camel"], date: "2026-09-01" },
        { id: 2, name: "Essential Cashmere Sweater", category: "Knitwear", price: 590, image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=600&q=80", sizes: ["XS", "S", "M", "L"], colors: ["Grey", "Black", "White"], date: "2026-09-10" },
        { id: 3, name: "Tailored Wide Leg Trousers", category: "Trousers", price: 650, image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1509631179647-0c120286ef5a?w=600&q=80", sizes: ["S", "M", "L"], colors: ["Black"], date: "2026-08-20" },
        { id: 4, name: "Minimal Leather Jacket", category: "Outerwear", price: 1850, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1520975954732-57dd22299614?w=600&q=80", sizes: ["M", "L", "XL"], colors: ["Black"], date: "2026-09-15" },
        { id: 5, name: "Signature Cotton Shirt", category: "Shirts", price: 320, image: "https://images.unsplash.com/photo-1596755094514-f87e32f8522b?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1603252109303-2751441dd157?w=600&q=80", sizes: ["S", "M", "L"], colors: ["White"], date: "2026-07-11" },
        { id: 6, name: "Structured Blazer", category: "Outerwear", price: 1100, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80", imageHover: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80", sizes: ["S", "M", "L"], colors: ["Camel", "Black"], date: "2026-09-25" }
    ];

    // ========================================================================
    // ESTADO DA APLICAÇÃO (STATE)
    // ========================================================================
    // cart: Carrinho de compras (itens salvos no localStorage)
    // itensSelecionados: Set (conjunto) de IDs de itens selecionados para pagamento
    // wishlist: Lista de produtos favoritos
    // currentQuickViewProduct: Produto atualmente exibido no modal
    // selectedSize: Tamanho selecionado pelo usuário
    // ========================================================================
    let cart = JSON.parse(localStorage.getItem('aura_cart')) || [];
    let itensSelecionados = new Set();
    let wishlist = [];
    let currentQuickViewProduct = null;
    let selectedSize = '';

   // ========================================================================
   // ELEMENTOS DO DOM (Document Object Model)
   // ========================================================================
   // getElementById: Busca um elemento pelo seu atributo id
   // querySelector: Busca um elemento usando seletores CSS
   // ========================================================================
const navbar = document.getElementById('navbar');
const heroBg = document.querySelector('.hero-bg');

// ========================================================================
// BOTÃO DE CONTA E MENU DROPDOWN
// ========================================================================
// botaoConta: Botão que abre o menu da conta
// menuConta: Menu dropdown com opções do usuário
// botaoSair: Botão para fazer logout
// ========================================================================
const botaoConta = document.getElementById('nav-account');
const menuConta = document.getElementById('menu-conta');
const botaoSair = document.getElementById('btn-sair');

// ========================================================================
// VERIFICAÇÃO SE ELEMENTOS EXISTEM
// ========================================================================
// if (botaoConta && menuConta): Só executa se ambos os elementos existirem
// Isso evita erros se o elemento não estiver na página atual
// ========================================================================
if (botaoConta && menuConta) {

    // ========================================================================
    // EVENTO DE CLIQUE NO BOTÃO DE CONTA
    // ========================================================================
    // addEventListener: Adiciona um ouvinte de eventos (no caso, 'click')
    // () => {}: Arrow function (função anônima)
    // ========================================================================
    botaoConta.addEventListener('click', () => {

        // ========================================================================
        // VERIFICAÇÃO DE AUTENTICAÇÃO
        // ========================================================================
        // sessionStorage: Armazena dados que duram enquanto a aba está aberta
        // getItem: Recupera um valor armazenado
        // token: JWT retornado pelo backend no login
        // ========================================================================
        const token = sessionStorage.getItem('token');

        // Se não houver token, redireciona para login
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        // Abre ou fecha o menu (toggle)
        // hidden: Propriedade booleana do HTML5
        // !menuConta.hidden: Inverte o valor atual (se true vira false, e vice-versa)
        menuConta.hidden = !menuConta.hidden;
    });

    // ========================================================================
    // FECHAR MENU AO CLICAR FORA
    // ========================================================================
    // event.target: Elemento que foi clicado
    // contains: Verifica se um elemento contém outro
    // Isso fecha o menu se o usuário clicar fora dele
    // ========================================================================
    document.addEventListener('click', (event) => {
        if (
            !menuConta.contains(event.target) &&
            !botaoConta.contains(event.target)
        ) {
            menuConta.hidden = true;
        }
    });
}

// ========================================================================
// SAIR DA CONTA (LOGOUT)
// ========================================================================
// removeItem: Remove um item do sessionStorage
// Limpa todos os dados do usuário e redireciona para a página inicial
// ========================================================================
if (botaoSair) {
    botaoSair.addEventListener('click', () => {

        // Encerra a sessão (remove o token)
        sessionStorage.removeItem('token');

        // Limpa os dados do usuário anterior
        wishlist = [];
        cart = [];
        itensSelecionados.clear();

        // Atualiza os ícones e o carrinho
        updateCartUI();

        // Fecha o menu da conta
        menuConta.hidden = true;

        // Continua na loja, sem pedir login
        window.location.href = 'index.html';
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
            sessionStorage.setItem(
                'paginaDestino',
                'index.html'
            );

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

        // Evita finalizar duas vezes
        botaoFinalizarCompra.disabled = true;
        botaoFinalizarCompra.textContent = 'Finalizando...';

        let pedidoCriado = false;

        try {

            console.log(
    'IDs enviados para finalizar:',
    [...itensSelecionados]
);
console.log('IDs enviados ao pedido:', [...itensSelecionados]);

const resposta = await fetch(
    'http://localhost:5154/api/pedidos/finalizar',
    {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            itensCarrinhoIds: [...itensSelecionados]
        })
    }
);
            if (resposta.status === 401) {
                sessionStorage.removeItem('token');
                window.location.href = 'login.html';
                return;
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem || 'Erro ao finalizar pedido.'
                );
            }

            pedidoCriado = true;

            console.log(
                'Pedido registrado no SQL Server:',
                dados
            );

            // Redireciona diretamente para pagamento


sessionStorage.setItem('abrirPagamentoAutomatico', String(dados.id));

window.location.href = 'meus-pedidos.html';

        } catch (erro) {
            console.error('Erro ao finalizar pedido:', erro);

            if (!pedidoCriado) {
                showToast(
                    'Não foi possível finalizar: ' + erro.message
                );
            }

        } finally {
            if (!pedidoCriado) {
                botaoFinalizarCompra.disabled = false;
                botaoFinalizarCompra.textContent = 'Finalizar compra';
       }
        }
    });
}


    // --- Gavetas/Modais (Drawers/Modals) ---
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const modalOverlay = document.getElementById('modal-overlay');
    const quickModal = document.getElementById('quick-view-modal');
    const toastEl = document.getElementById('toast');

    // --- Efeitos da Navbar e Rolagem (Scroll) ---
    window.addEventListener('scroll', () => {
        // Navbar fixa (Sticky)
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Efeito Parallax no Hero (RequestAnimationFrame para performance)
        requestAnimationFrame(() => {
            if (window.scrollY < window.innerHeight) {
                heroBg.style.transform = `translateY(${window.scrollY * 0.4}px) scale(${1 + window.scrollY * 0.0003})`;
            }
        });
    });

    // --- Menu Mobile ---
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.add('active');
    });
    document.getElementById('close-mobile-menu').addEventListener('click', () => {
        document.getElementById('mobile-menu').classList.remove('active');
    });

    // --- Intersection Observer (Revelação ao Rolar) ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // ========================================================================
    // RENDERIZAR PRODUTOS NA TELA
    // ========================================================================
    // items: Array de produtos para renderizar (pode ser filtrado)
    // Esta função cria elementos HTML dinamicamente para cada produto
    // ========================================================================
    function renderProducts(items) {
        // Limpa o grid de produtos
        productGrid.innerHTML = '';

        // Se não houver produtos, exibe mensagem
        if (items.length === 0) {
            productGrid.innerHTML = '<p>Nenhum produto encontrado com esses critérios.</p>';
            return;
        }

        // ========================================================================
        // forEach: Percorre cada item do array e executa uma função
        // ========================================================================
        items.forEach(product => {
            // Verifica se o produto está na lista de favoritos
            const isWished = wishlist.includes(product.id);

            // ========================================================================
            // createElement: Cria um novo elemento HTML dinamicamente
            // ========================================================================
            const card = document.createElement('div');
            card.className = 'product-card reveal fade-in active';

            // ========================================================================
            // Template Literals (``): Permite inserir variáveis em strings
            // ${variavel}: Substitui pelo valor da variável
            // ========================================================================
            card.innerHTML = `
                <div class="product-image" onclick="openQuickView(${product.id})">
                    <img src="${product.image}" alt="${product.name}" class="img-default" loading="lazy">
                    <img src="${product.imageHover}" alt="${product.name} Hover" class="img-hover" loading="lazy">
                    <button class="wishlist-btn ${isWished ? 'active' : ''}" onclick="toggleWishlist(event, ${product.id})" aria-label="Adicionar aos Favoritos">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    </button>
                    <div class="product-actions">
                        <button onclick="event.stopPropagation(); openQuickView(${product.id})">Visualização Rápida</button>
                        <button onclick="event.stopPropagation(); quickAddToCart(${product.id})">Adicionar Rápido</button>
                    </div>
                </div>
                <div class="product-info" onclick="openQuickView(${product.id})">
                    <h3>${product.name}</h3>
                    <p class="product-price">R$${product.price.toFixed(2)}</p>
                </div>
            `;

            // ========================================================================
            // appendChild: Adiciona o elemento como filho de outro elemento
            // ========================================================================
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

    cartCount.textContent = totalItems;
    cartDrawerCount.textContent = totalItems;
    cartSubtotal.textContent = `R$${subtotal.toFixed(2)}`;



        cartItemsContainer.innerHTML = '';

if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p>Seu carrinho está vazio.</p>';
} else {

    // Verifica se todos os produtos estão selecionados
    const todosMarcados = cart.every(item =>
        itensSelecionados.has(item.itemCarrinhoId)
    );

    // Cria a opção Selecionar todos
    cartItemsContainer.innerHTML = `
        <div class="selecionar-todos-carrinho">
            <label>
                <input
                    type="checkbox"
                    ${todosMarcados ? 'checked' : ''}
                    onchange="selecionarTodosCarrinho(this.checked)"
                >
                Selecionar todos
            </label>
        </div>
    `;

    cart.forEach(item => {
    const div = document.createElement('div');
    div.className = 'cart-item';

    div.innerHTML = `

    <input
        type="checkbox"
        class="checkbox-carrinho"
        ${itensSelecionados.has(item.itemCarrinhoId) ? 'checked' : ''}
        onchange="selecionarItemCarrinho(${item.itemCarrinhoId}, this.checked)"
        aria-label="Selecionar ${item.name} para pagamento"
    >

    <img src="${item.image}" alt="${item.name}">

                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>Tamanho: ${item.size}</p>
                        <p>R$${item.price.toFixed(2)}</p>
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


// ========================================================================
// ADICIONAR PRODUTO AO CARRINHO
// ========================================================================
// async: Indica que a função é assíncrona (usa await)
// product: Objeto do produto a ser adicionado
// size: Tamanho selecionado
// color: Cor selecionada (valor padrão: primeira cor disponível)
// ========================================================================
async function addToCart(product, size, color = product.colors?.[0] || '') {
        // Se não houver produto, não faz nada
        if (!product) return;

    // ========================================================================
    // VERIFICAÇÃO DE AUTENTICAÇÃO
    // ========================================================================
    const token = sessionStorage.getItem('token');

    if (!token) {
        alert('Você precisa fazer login para adicionar produtos!');
        window.location.href = 'login.html';
        return;
    }

    // ========================================================================
    // CHAMADA À API (fetch)
    // ========================================================================
    // fetch: Função do JavaScript para fazer requisições HTTP
    // await: Aguarda a resposta da API antes de continuar
    // ========================================================================
    try {
        const resposta = await fetch(
            'http://localhost:5154/api/carrinho',
            {
                method: 'POST',                  // Método HTTP POST (criar)
                headers: {
                    'Content-Type': 'application/json',  // Tipo do conteúdo
                    'Authorization': `Bearer ${token}`   // Token JWT no header
                },
                body: JSON.stringify({          // Corpo da requisição em JSON
                    produtoId: product.id,
                    quantidade: 1,
                    tamanho: size,
                    cor: color
                })
            }
        );

        // ========================================================================
        // TRATAMENTO DE ERRO 401 (Não Autorizado)
        // ========================================================================
        // Status 401 significa que o token expirou ou é inválido
        // ========================================================================
        if (resposta.status === 401) {
            alert('Sua sessão expirou. Faça login novamente.');
            sessionStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }

        // ========================================================================
        // VERIFICAÇÃO SE A REQUISIÇÃO FOI BEM-SUCEDIDA
        // ========================================================================
        // ok: true se status for 200-299, false caso contrário
        // ========================================================================
        if (!resposta.ok) {
            throw new Error(`Erro ao adicionar produto: ${resposta.status}`);
        }

        // ========================================================================
        // LEITURA DA RESPOSTA JSON
        // ========================================================================
        // json(): Converte a resposta de texto para objeto JavaScript
        // ========================================================================
        const dados = await resposta.json();

        console.log('Produto salvo no SQL Server:', dados);

        // ========================================================================
        // ATUALIZAÇÃO DO CARRINHO
        // ========================================================================
        await carregarCarrinho();

        // Exibe notificação de sucesso
        showToast('Produto adicionado ao carrinho!');
        openCart();

    } catch (erro) {
        // ========================================================================
        // TRATAMENTO DE ERROS
        // ========================================================================
        // catch: Captura erros que ocorrem no bloco try
        // ========================================================================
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

// Abre o carrinho automaticamente ao voltar dos favoritos
if (sessionStorage.getItem('abrirCarrinhoAutomatico') === 'sim') {
    sessionStorage.removeItem('abrirCarrinhoAutomatico');
    openCart();
}


    function closeCart() {
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
    }

    document.getElementById('nav-cart').addEventListener('click', openCart);
    document.getElementById('close-cart').addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);


    // --- Funcionalidade de Favoritos (Wishlist) ---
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
            const resposta = await fetch(
                `http://localhost:5154/api/favoritos/${productId}`,
                {
                    method: jaFavoritado ? 'DELETE' : 'POST',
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


applyFilters();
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
        applyFilters();
        return;
    }

    try {
        const resposta = await fetch(
            'http://localhost:5154/api/favoritos',
            {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            wishlist = [];
            applyFilters();
            return;
        }

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const dados = await resposta.json();

        wishlist = dados.map(favorito => favorito.produto.id);

        applyFilters();

        console.log('Favoritos carregados do SQL Server:', wishlist);

    } catch (erro) {
        console.error('Erro ao carregar favoritos:', erro);
    }
}



    // --- Modal de Visualização Rápida (Quick View) ---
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
                    <p class="quick-view-price">R$${currentQuickViewProduct.price.toFixed(2)}</p>

                    <div class="options-group">
                        <h4>Tamanho</h4>
                        <div class="size-btns">
                            ${currentQuickViewProduct.sizes.map(size => `
                                <button class="size-btn ${size === selectedSize ? 'selected' : ''}" onclick="selectSize('${size}')">${size}</button>
                            `).join('')}
                        </div>
                    </div>

<div class="options-group">
    <h4>Cor</h4>

    <select id="quick-view-color" class="quick-view-color">
        ${currentQuickViewProduct.colors.map(cor => `
            <option value="${cor}">${cor}</option>
        `).join('')}
    </select>
</div>

                    <button class="btn btn-primary w-100" onclick="addQuickViewToCart()">ADICIONAR AO CARRINHO</button>
                    <p style="margin-top: 1.5rem; font-size: 0.875rem; color: var(--color-grey);">Frete grátis em pedidos acima de R$500. Devoluções gratuitas em até 30 dias.</p>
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

        const corSelecionada = document.getElementById('quick-view-color').value;

        addToCart(
            currentQuickViewProduct,
            selectedSize,
            corSelecionada
        );

             closeModal();
    }
};





    function closeModal() {
        quickModal.classList.remove('active');
        modalOverlay.classList.remove('active');
    }

    document.getElementById('close-modal').addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', closeModal);

    // --- Validação da Newsletter ---
    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('newsletter-email').value;
        const msg = document.getElementById('newsletter-msg');

        if (email) {
            msg.textContent = "Obrigado por se inscrever na WEB STYLE.";
            msg.style.color = "var(--color-black)";
            document.getElementById('newsletter-email').value = '';
            setTimeout(() => msg.textContent = '', 4000);
        }
    });

    // --- Notificação Toast ---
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

// --- Inicialização ---
renderProducts(products);
carregarProdutos();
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
        const resposta = await fetch(
            'http://localhost:5154/api/favoritos',
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (!resposta.ok) {
            throw new Error('Erro ao buscar favoritos');
        }

        const favoritos = await resposta.json();

        contador.textContent = favoritos.length;

    } catch (erro) {
        console.error('Erro ao atualizar favoritos:', erro);
    }
}

// Atualiza o contador quando a página é carregada
atualizarContadorFavoritos();
