using LojaRoupas.API.Data;
using LojaRoupas.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace LojaRoupas.API.Controllers;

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
public async Task<IActionResult> Finalizar()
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

    // Busca os itens do carrinho do usuário
    var itensCarrinho = await _context.ItensCarrinho
        .Where(i => i.UsuarioId == usuarioId)
        .ToListAsync();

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
}