using LojaRoupas.API.Data;
using LojaRoupas.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LojaRoupas.API.Controllers;

public class FinalizarPedidoRequest
{
    public List<int> ItensCarrinhoIds { get; set; } = new();
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PedidosController : ControllerBase
{
    private readonly AppDbContext _context;

    public PedidosController(AppDbContext context)
    {
        _context = context;
    }
    // POST: api/pedidos/finalizar
[HttpPost("finalizar")]
public async Task<IActionResult> Finalizar(
    [FromBody] FinalizarPedidoRequest request)
{
    // Descobre quem é o usuário através do JWT
    var usuarioIdTexto = User.FindFirst(
        ClaimTypes.NameIdentifier
    )?.Value;

    if (usuarioIdTexto == null)
    {
        return Unauthorized();
    }

    int usuarioId = int.Parse(usuarioIdTexto);


if (request?.ItensCarrinhoIds == null ||
    request.ItensCarrinhoIds.Count == 0)
{
    return BadRequest(new
    {
        mensagem = "Selecione pelo menos um produto."
    });
}

var idsSelecionados = request.ItensCarrinhoIds
    .Distinct()
    .ToList();

var itensCarrinho = await _context.ItensCarrinho
    .Where(i =>
        i.UsuarioId == usuarioId &&
        idsSelecionados.Contains(i.Id))
    .ToListAsync();

if (itensCarrinho.Count != idsSelecionados.Count)
{
    return BadRequest(new
    {
        mensagem = "Um ou mais itens selecionados não estão no seu carrinho."
    });
}


    // Não permite finalizar um carrinho vazio
    if (itensCarrinho.Count == 0)
    {
        return BadRequest(new
        {
            mensagem = "O carrinho está vazio."
        });
    }

    // Busca os produtos que estão no carrinho
    var produtosIds = itensCarrinho
        .Select(i => i.ProdutoId)
        .ToList();

    var produtos = await _context.Produtos
        .Where(p => produtosIds.Contains(p.Id))
        .ToListAsync();

    // Calcula o valor total
    decimal valorTotal = 0;

    foreach (var item in itensCarrinho)
    {
        var produto = produtos
            .First(p => p.Id == item.ProdutoId);

        valorTotal += produto.Preco * item.Quantidade;
    }

    // Cria o pedido
    var pedido = new Pedido
    {
        UsuarioId = usuarioId,
        ValorTotal = valorTotal,
        Status = "Pendente",
        DataPedido = DateTime.Now
    };

    _context.Pedidos.Add(pedido);

    // Salva primeiro para gerar o ID do pedido
    await _context.SaveChangesAsync();

    // Transforma cada item do carrinho em ItemPedido
    foreach (var item in itensCarrinho)
    {
        var produto = produtos
            .First(p => p.Id == item.ProdutoId);

        var itemPedido = new ItemPedido
        {
            PedidoId = pedido.Id,
            ProdutoId = produto.Id,
            Quantidade = item.Quantidade,
            Tamanho = item.Tamanho,
            Cor = item.Cor,
            PrecoUnitario = produto.Preco
        };

        _context.ItensPedido.Add(itemPedido);
    }

    // Limpa o carrinho
    _context.ItensCarrinho.RemoveRange(itensCarrinho);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Pedido realizado com sucesso!",
        pedido.Id,
        pedido.ValorTotal,
        pedido.Status,
        pedido.DataPedido
    });
}
// GET: api/pedidos
// GET: api/pedidos
[HttpGet]
public async Task<IActionResult> Listar()
{
    // Pega o ID do usuário através do JWT
    var usuarioIdTexto = User.FindFirst(
        ClaimTypes.NameIdentifier
    )?.Value;

    if (usuarioIdTexto == null)
    {
        return Unauthorized();
    }

    int usuarioId = int.Parse(usuarioIdTexto);

    // Busca os pedidos do usuário
    var pedidos = await _context.Pedidos
        .Where(p => p.UsuarioId == usuarioId)
        .OrderByDescending(p => p.DataPedido)
        .ToListAsync();

    // Monta a resposta completa
    var resultado = new List<object>();

    foreach (var pedido in pedidos)
    {
        // Busca os itens desse pedido
        var itens = await _context.ItensPedido
            .Where(i => i.PedidoId == pedido.Id)
            .Join(
                _context.Produtos,
                item => item.ProdutoId,
                produto => produto.Id,
                (item, produto) => new
                {
                    item.Id,
                    item.ProdutoId,
                    produto.Nome,
                    produto.Imagem,
                    item.Quantidade,
                    item.Tamanho,
                    item.Cor,
                    item.PrecoUnitario,

                    Subtotal = item.PrecoUnitario * item.Quantidade
                }
            )
            .ToListAsync();

        resultado.Add(new
        {
            pedido.Id,
            pedido.ValorTotal,
            pedido.Status,
            pedido.DataPedido,
            Itens = itens
        });
    }

    return Ok(resultado);
}
// POST: api/pedidos/123/cancelar
[HttpPost("{pedidoId}/cancelar")]
public async Task<IActionResult> Cancelar(int pedidoId)
{
    // Identifica o usuário logado
    var usuarioIdTexto = User.FindFirst(
        ClaimTypes.NameIdentifier
    )?.Value;

    if (!int.TryParse(usuarioIdTexto, out int usuarioId))
    {
        return Unauthorized();
    }

    // Busca o pedido e seus produtos
    var pedido = await _context.Pedidos
        .FirstOrDefaultAsync(p =>
            p.Id == pedidoId &&
            p.UsuarioId == usuarioId
        );

    if (pedido == null)
    {
        return NotFound(new
        {
            mensagem = "Pedido não encontrado."
        });
    }

    // Apenas pedidos pendentes podem ser cancelados
    if (pedido.Status != "Pendente")
    {
        return BadRequest(new
        {
            mensagem = "Somente pedidos pendentes podem ser cancelados."
        });
    }

    // Impede cancelamento de pedidos com pagamento confirmado
    var pagamentoConfirmado = await _context.Pagamentos
        .AnyAsync(p =>
            p.PedidoId == pedidoId &&
            p.Status == "Pago"
        );

    if (pagamentoConfirmado)
    {
        return BadRequest(new
        {
            mensagem = "Este pedido já foi pago."
        });
    }

    // Busca os produtos do pedido
    var itensPedido = await _context.ItensPedido
        .Where(i => i.PedidoId == pedidoId)
        .ToListAsync();

    // Transação: devolução dos itens e cancelamento juntos
    await using var transacao =
        await _context.Database.BeginTransactionAsync();

    foreach (var item in itensPedido)
    {
        // Verifica se o produto já está no carrinho
        var itemExistente = await _context.ItensCarrinho
            .FirstOrDefaultAsync(i =>
                i.UsuarioId == usuarioId &&
                i.ProdutoId == item.ProdutoId &&
                i.Tamanho == item.Tamanho &&
                i.Cor == item.Cor
            );

        if (itemExistente != null)
        {
            // Soma as quantidades
            itemExistente.Quantidade += item.Quantidade;
        }
        else
        {
            // Devolve o produto ao carrinho
            _context.ItensCarrinho.Add(new ItemCarrinho
            {
                UsuarioId = usuarioId,
                ProdutoId = item.ProdutoId,
                Quantidade = item.Quantidade,
                Tamanho = item.Tamanho,
                Cor = item.Cor
            });
        }
    }

    // Marca o pedido como cancelado
    pedido.Status = "Cancelado";

    await _context.SaveChangesAsync();
    await transacao.CommitAsync();

    return Ok(new
    {
        mensagem = "Pedido cancelado! Produtos devolvidos ao carrinho."
    });
}
}