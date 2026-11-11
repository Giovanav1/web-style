document.addEventListener('DOMContentLoaded', () => {
    // Trava a Navbar no estado visível escuro assim como no catálogo
    const navbar = document.getElementById('navbar');
    if (navbar) {
        navbar.classList.add('scrolled');
    }

    // --- Data: Inventário EXCLUSIVO da página Sale ---
    const saleProducts = [
        { 
            id: 201, 
            name: "Saia Longa", 
            category: "Saias", 
            price: 890, 
            originalPrice: 1290,
            image: "imagens/saialonga.png", 
            imageHover: "imagens/saialongalook.png", 
            sizes: ["P", "M", "G"], 
            colors: ["white"], 
            date: "2026-10-10" 
        },
        { 
            id: 202, 
            name: "Blusa Básica", 
            category: "Casual", 
            price: 390, 
            originalPrice: 590,
            image: "imagens/blusamarrom.png", 
            imageHover: "imagens/saialongalook.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Marrom"], 
            colorImages: {
                "Grey": "imagens/camisa.png",
                "White": "imagens/camisabranca.png"
            },
            date: "2026-10-08" 
        },
        { 
            id: 203, 
            name: "Short", 
            category: "Casual", 
            price: 450, 
            originalPrice: 650,
            image: "imagens/shortbranco.png", 
            imageHover: "imagens/shortrosa.png", 
            sizes: ["P", "M"], 
            colors: ["branco", "rosa"], 
            colorImages: {
                "Black": "imagens/blusarenda.png",
                "Azul": "imagens/blusarendaazul.png"
            },
            date: "2026-10-05" 
        },
        { 
            id: 204, 
            name: "Blazer Básico", 
            category: "Social", 
            price: 790, 
            originalPrice: 1100,
            image: "imagens/camisafluida.png", 
            imageHover: "imagens/calcaverdeoliva.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Laranja"], 
            colorImages: {
                "Areia": "imagens/calcaareia.png",
                "Oliva": "imagens/calcaverdeoliva.png"
            },
            date: "2026-10-02" 
        }
    ];

    // Elementos DOM
    const productGrid = document.getElementById('product-grid');
    const filterCat = document.getElementById('filter-category');
    const filterCol = document.getElementById('filter-color');
    const filterPri = document.getElementById('filter-price');
    const sortProd = document.getElementById('sort-products');

    function getSaleColorHex(colorName) {
        const name = (colorName || '').toLowerCase();
        if (name.includes('Marrom') || name.includes('marrom')) return '#654321';
        if (name.includes('sálvia') || name.includes('salvia')) return '#87a96b';
        if (name.includes('terra cota') || name.includes('terracota') || name.includes('terra')) return '#E35336';
        if (name.includes('white') || name.includes('branco')) return '#ffffff';
        if (name.includes('Laranja') || name.includes('laranja')) return '#FF5C00';
        if (name.includes('black') || name.includes('preto')) return '#111111';
        if (name.includes('Rosa') || name.includes('rosa')) return '#ff13f0';
        if (name.includes('azul')) return '#2b4c7e';
        return '#cccccc';
    }

    window.changeSaleColorImage = (event, productId, colorName, newImgSrc) => {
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

    function renderSaleProducts(items) {
        if (!productGrid) return;
        productGrid.innerHTML = '';

        if (items.length === 0) {
            productGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; padding: 3rem 0;">Nenhum produto em promoção encontrado com os filtros selecionados.</p>';
            return;
        }

        const activeWishlist = window.wishlist || [];

        items.forEach(product => {
            const isWished = activeWishlist.includes(product.id);
            const card = document.createElement('div');
            card.className = 'product-card reveal fade-in active';
            card.id = `prod-card-${product.id}`;

            let colorDotsHTML = '';
            if (product.colors && product.colors.length > 0) {
                colorDotsHTML = `
                    <div class="product-colors" onclick="event.stopPropagation()">
                        ${product.colors.map((color, index) => {
                            const imgSrc = product.colorImages && product.colorImages[color] 
                                ? product.colorImages[color] 
                                : product.image;
                            const hex = getSaleColorHex(color);
                            return `
                                <button 
                                    class="color-dot ${index === 0 ? 'active' : ''}" 
                                    style="background-color: ${hex};" 
                                    title="${color}"
                                    onclick="changeSaleColorImage(event, ${product.id}, '${color}', '${imgSrc}')">
                                </button>
                            `;
                        }).join('')}
                    </div>
                `;
            }

            const priceHTML = product.originalPrice 
                ? `<span style="text-decoration: line-through; color: var(--color-grey); margin-right: 0.5rem; font-size: 0.9rem;">R$ ${product.originalPrice.toFixed(2)}</span>
                   <span style="color: #d9534f; font-weight: 500;">R$ ${product.price.toFixed(2)}</span>`
                : `<span>R$ ${product.price.toFixed(2)}</span>`;

            card.innerHTML = `
                <div class="product-image" onclick="openQuickView(${product.id})">
                    <span style="position: absolute; top: 12px; left: 12px; z-index: 2; background-color: #111111; color: #ffffff; padding: 4px 8px; font-size: 0.75rem; letter-spacing: 1px; text-transform: uppercase;">SALE</span>
                    <img src="${product.image}" alt="${product.name}" class="img-default" loading="lazy">
                    <img src="${product.imageHover}" alt="${product.name} Hover" class="img-hover" loading="lazy">
                    <button class="wishlist-btn ${isWished ? 'active' : ''}" onclick="toggleWishlist(event, ${product.id})" aria-label="Favoritar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isWished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    </button>
                    <div class="product-actions">
                        <button onclick="event.stopPropagation(); openQuickView(${product.id})">Visualização Rápida</button>
                        <button onclick="event.stopPropagation(); quickAddToCart(${product.id})">Adicionar Rápido</button>
                    </div>
                </div>
                <div class="product-info" onclick="openQuickView(${product.id})">
                    <h3>${product.name}</h3>
                    <p class="product-price">${priceHTML}</p>
                    ${colorDotsHTML}
                </div>
            `;
            productGrid.appendChild(card);
        });
    }

    function applySaleFilters() {
        let filtered = [...saleProducts];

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

        renderSaleProducts(filtered);
    }

    [filterCat, filterCol, filterPri, sortProd].forEach(el => {
        if (el) el.addEventListener('change', applySaleFilters);
    });

    // Registra no ecossistema global para o Quick View encontrar os produtos da Sale
    window.products = saleProducts;

    applySaleFilters();
});