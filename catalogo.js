document.addEventListener('DOMContentLoaded', () => {
    // --- Data: Inventário EXCLUSIVO para a página de Catálogo (catalogo.html) ---
    const catalogProducts = [
        { 
            id: 101, 
            name: "Casaco Rosa", 
            category: "Social", 
            price: 1100, 
            image: "imagens/casacorosa.png", 
            imageHover: "imagens/altoveraorosa.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Rosa"], 
          
            date: "2026-10-01" 
        },
        { 
            id: 102, 
            name: "Regata Terra", 
            category: "Social", 
            price: 450, 
            image: "imagens/regataterra.png", 
            imageHover: "imagens/altoverao2.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Terra Cota"], 
         
            date: "2026-09-28" 
        },
        { 
            id: 103, 
            name: "Conjunto verde-sálvia", 
            category: "Casual", 
            price: 1420, 
            image: "imagens/camisacurta.png", 
            imageHover: "imagens/saiaverde.png", 
            sizes: ["P", "M", "G", "GG"], 
            colors: ["Sálvia", "White"], 
            colorImages: {
                "Sálvia": "imagens/trico.png",
                "White": "imagens/trico-hover.png"
            },
            date: "2026-09-18" 
        },
        { 
            id: 104, 
            name: "Regata branca básica", 
            category: "Shirts", 
            price: 490, 
            image: "imagens/regatabrancabasica.png", 
            imageHover: "imagens/regatabrancalook.png", 
            sizes: ["PP", "P", "M"], 
            colors: ["white"], 
            colorImages: {
                "Oliva": "imagens/colete.png",
                "Black": "imagens/colete-hover.png"
            },
            date: "2026-09-12" 
        },
        { 
            id: 105, 
            name: " Vestido longo em camadas", 
            category: "Social", 
            price: 1250, 
            image: "imagens/vestidoamarelo.png", 
            imageHover: "imagens/vestidocategoria.png", 
            sizes: ["P", "M", "G", "GG"], 
            colors: ["Amarelo"], 
            colorImages: {
                "White": "imagens/calcawide.png",
                "Areia": "imagens/calcawide-hover.png"
            },
            date: "2026-08-30" 
        },
        { 
            id: 106, 
            name: " Macacão azul luminoso", 
            category: "Casual", 
            price: 1200, 
            image: "imagens/macacaoazul.png", 
            imageHover: "imagens/altoverao3.png", 
            sizes: ["P", "M", "G"], 
            colors: ["Azul"], 
            colorImages: {
                "Black": "imagens/jaquetacouro.png",
                "Caramelo": "imagens/jaquetacouro-hover.png"
            },
            date: "2026-10-05" 
        }
    ];

    // Elementos DOM
    const productGrid = document.getElementById('product-grid');
    const filterCat = document.getElementById('filter-category');
    const filterCol = document.getElementById('filter-color');
    const filterPri = document.getElementById('filter-price');
    const sortProd = document.getElementById('sort-products');

    // Mapeamento de cores para a paleta Quiet Luxury
    function getCatalogColorHex(colorName) {
        const name = colorName.toLowerCase();
        if (name.includes('Terra Cota') || name.includes('terra cota')) return '#E35336';
        if (name.includes('sálvia') || name.includes('salvia')) return '#87a96b';
        if (name.includes('Amarelo') || name.includes('amarelo')) return '#FFFF00';
        if (name.includes('white') || name.includes('branco')) return '#ffffff';
        if (name.includes('Azul') || name.includes('azul')) return '#111184';
        if (name.includes('areia')) return '#d8c3a5';
        if (name.includes('Rosa') || name.includes('rosa')) return '#ff13f0';
        return '#cccccc';
    }

    // Função para alterar imagem no swatch de cor
    window.changeCatalogColorImage = (event, productId, colorName, newImgSrc) => {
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

    // Renderização dos cards do Catálogo
    function renderCatalogProducts(items) {
        if (!productGrid) return;
        productGrid.innerHTML = '';

        if (items.length === 0) {
            productGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1; padding: 3rem 0;">Nenhum produto encontrado na coleção com os filtros selecionados.</p>';
            return;
        }

        // Recupera wishlist ativa via array global (definida no script.js)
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
                            const hex = getCatalogColorHex(color);
                            return `
                                <button 
                                    class="color-dot ${index === 0 ? 'active' : ''}" 
                                    style="background-color: ${hex};" 
                                    title="${color}"
                                    onclick="changeCatalogColorImage(event, ${product.id}, '${color}', '${imgSrc}')">
                                </button>
                            `;
                        }).join('')}
                    </div>
                `;
            }

            card.innerHTML = `
                <div class="product-image" onclick="openQuickView(${product.id})">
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
                    <p class="product-price">R$ ${product.price.toFixed(2)}</p>
                    ${colorDotsHTML}
                </div>
            `;
            productGrid.appendChild(card);
        });
    }

    // Aplicação dos Filtros Exclusivos do Catálogo
    function applyCatalogFilters() {
        let filtered = [...catalogProducts];

        if (filterCat) {
            const cat = filterCat.value;
            if (cat !== 'all') filtered = filtered.filter(p => p.category === cat);
        }

        if (filterCol) {
            const col = filterCol.value;
            if (col !== 'all') filtered = filtered.filter(p => p.colors.includes(col));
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

        renderCatalogProducts(filtered);
    }

    // Registra Event Listeners nos controles da página catalogo.html
    [filterCat, filterCol, filterPri, sortProd].forEach(el => {
        if (el) el.addEventListener('change', applyCatalogFilters);
    });

    // Registra o array local no ecossistema global para que o Quick View/Modal encontre o produto
    window.products = catalogProducts;

    // Inicializa a renderização da vitrine do catálogo
    applyCatalogFilters();
});