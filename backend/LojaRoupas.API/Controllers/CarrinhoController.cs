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
public class CarrinhoController : ControllerBase
{
    private readonly AppDbContext _context;

    public CarrinhoController(AppDbContext context)
    {
        _context = context;
    }
    // POST: api/carrinho
[HttpPost]
public async Task<IActionResult> Adicionar(ItemCarrinho item)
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

    // Verifica se o produto existe
    var produtoExiste = await _context.Produtos
        .AnyAsync(p => p.Id == item.ProdutoId);

    if (!produtoExiste)
    {
        return NotFound(new
        {
            mensagem = "Produto não encontrado."
        });
    }

    // Validação da quantidade
    if (item.Quantidade <= 0)
    {
        return BadRequest(new
        {
            mensagem = "A quantidade deve ser maior que zero."
        });
    }

   // Verifica se o produto já está no carrinho do usuário
var itemExistente = await _context.ItensCarrinho
    .FirstOrDefaultAsync(i =>
        i.UsuarioId == usuarioId &&
        i.ProdutoId == item.ProdutoId &&
        i.Tamanho == item.Tamanho &&
        i.Cor == item.Cor
    );

if (itemExistente != null)
{
    // Se já existe, aumenta a quantidade
    itemExistente.Quantidade += item.Quantidade;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Quantidade atualizada no carrinho!",
        itemExistente.Id,
        itemExistente.ProdutoId,
        itemExistente.Quantidade,
        itemExistente.Tamanho,
        itemExistente.Cor
    });
}

// Se não existe, cadastra um novo item
item.UsuarioId = usuarioId;

_context.ItensCarrinho.Add(item);

await _context.SaveChangesAsync();

return Ok(new
{
    mensagem = "Produto adicionado ao carrinho!",
    item.Id,
    item.ProdutoId,
    item.Quantidade,
    item.Tamanho,
    item.Cor
});
}
// GET: api/carrinho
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

    // Busca os itens do carrinho junto com os produtos
    var itens = await _context.ItensCarrinho
        .Where(i => i.UsuarioId == usuarioId)
        .Join(
            _context.Produtos,
            item => item.ProdutoId,
            produto => produto.Id,
            (item, produto) => new
            {
                item.Id,
                item.Quantidade,
                item.Tamanho,
                item.Cor,

                Produto = produto,

                Subtotal = produto.Preco * item.Quantidade
            }
        )
        .ToListAsync();

    // Calcula o valor total do carrinho
    var total = itens.Sum(i => i.Subtotal);

    return Ok(new
    {
        itens,
        total
    });
}
// PUT: api/carrinho/1
[HttpPut("{id}")]
public async Task<IActionResult> AlterarQuantidade(
    int id,
    int quantidade)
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

    // A quantidade precisa ser maior que zero
    if (quantidade <= 0)
    {
        return BadRequest(new
        {
            mensagem = "A quantidade deve ser maior que zero."
        });
    }

    // Procura o item no carrinho do usuário logado
    var item = await _context.ItensCarrinho
        .FirstOrDefaultAsync(i =>
            i.Id == id &&
            i.UsuarioId == usuarioId
        );

    if (item == null)
    {
        return NotFound(new
        {
            mensagem = "Item não encontrado no carrinho."
        });
    }

    // Altera a quantidade
    item.Quantidade = quantidade;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Quantidade atualizada!",
        item.Id,
        item.ProdutoId,
        item.Quantidade,
        item.Tamanho,
        item.Cor
    });
}
// DELETE: api/carrinho/1
[HttpDelete("{id}")]
public async Task<IActionResult> Remover(int id)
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

    // Procura o item no carrinho do usuário logado
    var item = await _context.ItensCarrinho
        .FirstOrDefaultAsync(i =>
            i.Id == id &&
            i.UsuarioId == usuarioId
        );

    if (item == null)
    {
        return NotFound(new
        {
            mensagem = "Item não encontrado no carrinho."
        });
    }

    // Remove o item
    _context.ItensCarrinho.Remove(item);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Produto removido do carrinho!"
    });
}
}