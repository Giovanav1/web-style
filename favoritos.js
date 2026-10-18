
const API = 'http://localhost:5154';

// Formata os preços em reais
function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

// Busca os favoritos do usuário
async function carregarFavoritos() {

    const token = sessionStorage.getItem('token');
    const lista = document.getElementById('lista-favoritos');

    if (!token) {
        sessionStorage.setItem('paginaDestino', 'favoritos.html');
        window.location.href = 'login.html';
        return;
    }

    try {
        const resposta = await fetch(`${API}/api/favoritos`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            sessionStorage.setItem('paginaDestino', 'favoritos.html');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao carregar favoritos.');
        }

        const favoritos = await resposta.json();

        lista.innerHTML = '';

        if (favoritos.length === 0) {
            lista.innerHTML = `
                <p class="mensagem">
                    Você ainda não adicionou produtos aos favoritos. ❤️
                </p>
            `;
            return;
        }

        favoritos.forEach(favorito => {

            const produto = favorito.produto;

            const card = document.createElement('div');
            card.className = 'produto';

            const imagem = document.createElement('img');
            imagem.src = produto.imagem;
            imagem.alt = produto.nome;

            const info = document.createElement('div');
            info.className = 'produto-info';

            const nome = document.createElement('h2');
            nome.textContent = produto.nome;

            const preco = document.createElement('p');
            preco.className = 'preco';
            preco.textContent = formatarMoeda(produto.preco);

 // SELEÇÃO DE TAMANHO
const labelTamanho = document.createElement('label');
labelTamanho.textContent = 'Tamanho: ';

const selecionarTamanho = document.createElement('select');

(produto.tamanhos || []).forEach(tamanho => {
    const opcao = document.createElement('option');
    opcao.value = tamanho;
    opcao.textContent = tamanho;
    selecionarTamanho.appendChild(opcao);
});

labelTamanho.appendChild(selecionarTamanho);
console.log('Tamanhos do produto:', produto.nome, produto.tamanhos);

// SELEÇÃO DE COR
const labelCor = document.createElement('label');
labelCor.textContent = 'Cor: ';

const selecionarCor = document.createElement('select');

(produto.cores || []).forEach(cor => {
    const opcao = document.createElement('option');
    opcao.value = cor;
    opcao.textContent = cor;
    selecionarCor.appendChild(opcao);
});

labelCor.appendChild(selecionarCor);
console.log('Cores do produto:', produto.nome, produto.cores);

            
const botaoCarrinho = document.createElement('button');
botaoCarrinho.className = 'adicionar-carrinho';
botaoCarrinho.textContent = 'Adicionar ao carrinho';

botaoCarrinho.addEventListener('click', async () => {
    const tamanhos = produto.tamanhos || [];
    const cores = produto.cores || [];

    if (tamanhos.length === 0) {
        alert('Este produto não possui tamanhos disponíveis.');
        return;
    }

   
const tamanho = selecionarTamanho.value;
const cor = selecionarCor.value;

    botaoCarrinho.disabled = true;
    botaoCarrinho.textContent = 'Adicionando...';

    try {
        const token = sessionStorage.getItem('token');

        const resposta = await fetch(`${API}/api/carrinho`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                produtoId: produto.id,
                quantidade: 1,
                tamanho: tamanho,
                cor: cor
            })
        });

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            sessionStorage.setItem('paginaDestino', 'favoritos.html');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Não foi possível adicionar ao carrinho.');
        }

        botaoCarrinho.textContent = 'Adicionado!';
        abrirCarrinho();

    } catch (erro) {
        console.error(erro);
        botaoCarrinho.textContent = 'Tentar novamente';
    } finally {
        botaoCarrinho.disabled = false;
    }
});

            const botaoRemover = document.createElement('button');
            botaoRemover.className = 'remover';
            botaoRemover.textContent = '♡ Remover dos favoritos';

            botaoRemover.addEventListener('click', async () => {
                await removerFavorito(produto.id);
            });

            
info.append(
    nome,
    preco,
    labelTamanho,
    labelCor,
    botaoCarrinho,
    botaoRemover
);

card.append(imagem, info);
lista.appendChild(card);

        });

    } catch (erro) {
        console.error('Erro ao carregar favoritos:', erro);
        lista.textContent = 'Não foi possível carregar seus favoritos.';
    }
}

// Remove o produto dos favoritos
async function removerFavorito(produtoId) {

    const token = sessionStorage.getItem('token');

    try {
        const resposta = await fetch(
            `${API}/api/favoritos/${produtoId}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            sessionStorage.setItem('paginaDestino', 'favoritos.html');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao remover favorito.');
        }

        await carregarFavoritos();

    } catch (erro) {
        console.error('Erro ao remover favorito:', erro);
        alert('Não foi possível remover o produto dos favoritos.');
    }
}

// ELEMENTOS DO CARRINHO LATERAL
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const fecharCarrinho = document.getElementById('close-cart');


async function carregarCarrinhoFavoritos() {
    const token = sessionStorage.getItem('token');
    const lista = document.getElementById('cart-items');
    const contador = document.getElementById('cart-drawer-count');
    const subtotal = document.getElementById('cart-subtotal');

    lista.textContent = 'Carregando carrinho...';

    try {
        const resposta = await fetch(`${API}/api/carrinho`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            sessionStorage.setItem('paginaDestino', 'favoritos.html');
            window.location.href = 'login.html';
            return;
        }

        if (!resposta.ok) {
            throw new Error('Erro ao carregar carrinho.');
        }

        const dados = await resposta.json();
        const itens = dados.itens || [];

        lista.innerHTML = '';

        const quantidadeTotal = itens.reduce(
            (total, item) => total + item.quantidade, 0
        );

        const valorTotal = itens.reduce(
            (total, item) =>
                total + Number(item.produto.preco) * item.quantidade, 0
        );

        contador.textContent = quantidadeTotal;
        subtotal.textContent = formatarMoeda(valorTotal);

        if (itens.length === 0) {
            lista.textContent = 'Seu carrinho está vazio.';
            return;
        }

        itens.forEach(item => {
            const div = document.createElement('div');
            div.className = 'cart-item';

            const imagem = document.createElement('img');
            imagem.src = item.produto.imagem;
            imagem.alt = item.produto.nome;

            const info = document.createElement('div');
            info.className = 'cart-item-info';

            const nome = document.createElement('h4');
            nome.textContent = item.produto.nome;

            const detalhes = document.createElement('p');
            detalhes.textContent =
                `Tamanho: ${item.tamanho} | Quantidade: ${item.quantidade}`;

            const preco = document.createElement('p');
            preco.textContent = formatarMoeda(
                Number(item.produto.preco) * item.quantidade
            );

            
const controles = document.createElement('div');
controles.className = 'cart-controls';

const diminuir = document.createElement('button');
diminuir.textContent = '−';

const quantidade = document.createElement('span');
quantidade.textContent = item.quantidade;

const aumentar = document.createElement('button');
aumentar.textContent = '+';

const remover = document.createElement('button');
remover.className = 'remove-item';
remover.textContent = 'Remover';

diminuir.onclick = () => alterarQuantidade(item, -1);
aumentar.onclick = () => alterarQuantidade(item, 1);
remover.onclick = () => removerItemCarrinho(item.id);

controles.append(diminuir, quantidade, aumentar);
info.append(nome, detalhes, preco, controles, remover);

            div.append(imagem, info);
            lista.appendChild(div);
        });

    } catch (erro) {
        console.error('Erro ao carregar carrinho:', erro);
        lista.textContent = 'Não foi possível carregar o carrinho.';
    }
}


async function alterarQuantidade(item, diferenca) {
    const novaQuantidade = item.quantidade + diferenca;

    if (novaQuantidade <= 0) {
        await removerItemCarrinho(item.id);
        return;
    }

    const token = sessionStorage.getItem('token');

    try {
        const resposta = await fetch(
            `${API}/api/carrinho/${item.id}?quantidade=${novaQuantidade}`,
            {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (!resposta.ok) {
            throw new Error('Erro ao atualizar quantidade.');
        }

        await carregarCarrinhoFavoritos();

    } catch (erro) {
        console.error(erro);
        alert('Não foi possível atualizar a quantidade.');
    }
}

async function removerItemCarrinho(itemId) {
    const token = sessionStorage.getItem('token');

    try {
        const resposta = await fetch(
            `${API}/api/carrinho/${itemId}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (!resposta.ok) {
            throw new Error('Erro ao remover produto.');
        }

        await carregarCarrinhoFavoritos();

    } catch (erro) {
        console.error(erro);
        alert('Não foi possível remover o produto.');
    }
}

async function abrirCarrinho() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');

    await carregarCarrinhoFavoritos();
}


// Fecha o carrinho
function fecharCarrinhoLateral() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
}

// Botão X para fechar
fecharCarrinho.addEventListener('click', fecharCarrinhoLateral);

// Clicar fora do carrinho também fecha
cartOverlay.addEventListener('click', fecharCarrinhoLateral);

// FINALIZAR COMPRA PELOS FAVORITOS
const botaoFinalizar = document.getElementById('btn-finalizar-compra');

botaoFinalizar.addEventListener('click', async () => {
    const token = sessionStorage.getItem('token');

    if (!token) {
        sessionStorage.setItem('paginaDestino', 'favoritos.html');
        window.location.href = 'login.html';
        return;
    }

    // Impede finalizar um carrinho vazio
    const respostaCarrinho = await fetch(`${API}/api/carrinho`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    }).catch(() => null);

    if (!respostaCarrinho || !respostaCarrinho.ok) {
        alert('Não foi possível verificar o carrinho.');
        return;
    }

    const carrinho = await respostaCarrinho.json();

    if (!carrinho.itens || carrinho.itens.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }

    botaoFinalizar.disabled = true;
    botaoFinalizar.textContent = 'Finalizando...';

    let pedidoCriado = false;

    try {
        const resposta = await fetch(
            `${API}/api/pedidos/finalizar`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        if (resposta.status === 401) {
            sessionStorage.removeItem('token');
            sessionStorage.setItem('paginaDestino', 'favoritos.html');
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

        // Identifica o pedido para abrir o pagamento automaticamente
        sessionStorage.setItem(
            'abrirPagamentoAutomatico',
            String(dados.id)
        );

        // Abre a página de pedidos
        window.location.href = 'meus-pedidos.html';

    } catch (erro) {
        console.error('Erro ao finalizar compra:', erro);

        if (!pedidoCriado) {
            alert('Não foi possível finalizar: ' + erro.message);
        }

    } finally {
        if (!pedidoCriado) {
            botaoFinalizar.disabled = false;
            botaoFinalizar.textContent = 'FINALIZAR COMPRA';
        }
    }
});

// Carrega os favoritos ao abrir a página
carregarFavoritos();
