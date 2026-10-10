using LojaRoupas.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using LojaRoupas.API.Models;
using Microsoft.EntityFrameworkCore;

namespace LojaRoupas.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FavoritosController : ControllerBase
{
    private readonly AppDbContext _context;

    public FavoritosController(AppDbContext context)
    {
        _context = context;
    }
    // POST: api/favoritos/5
[HttpPost("{produtoId}")]
public async Task<IActionResult> Adicionar(int produtoId)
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
        .AnyAsync(p => p.Id == produtoId);

    if (!produtoExiste)
    {
        return NotFound(new
        {
            mensagem = "Produto não encontrado."
        });
    }

    // Verifica se já está nos favoritos
    var jaFavoritado = await _context.Favoritos
        .AnyAsync(f =>
            f.UsuarioId == usuarioId &&
            f.ProdutoId == produtoId
        );

    if (jaFavoritado)
    {
        return BadRequest(new
        {
            mensagem = "Este produto já está nos favoritos."
        });
    }

    // Cria o favorito
    var favorito = new Favorito
    {
        UsuarioId = usuarioId,
        ProdutoId = produtoId
    };

    _context.Favoritos.Add(favorito);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Produto adicionado aos favoritos!",
        favorito.Id,
        favorito.UsuarioId,
        favorito.ProdutoId
    });
}
// GET: api/favoritos
[HttpGet]
// GET: api/favoritos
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

    // Busca os favoritos e também os dados dos produtos
    var favoritos = await _context.Favoritos
        .Where(f => f.UsuarioId == usuarioId)
        .Join(
            _context.Produtos,
            favorito => favorito.ProdutoId,
            produto => produto.Id,
            (favorito, produto) => new
            {
                favorito.Id,
                Produto = produto
            }
        )
        .ToListAsync();

    return Ok(favoritos);
}
// DELETE: api/favoritos/3
[HttpDelete("{produtoId}")]
public async Task<IActionResult> Remover(int produtoId)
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

    // Procura o produto nos favoritos desse usuário
    var favorito = await _context.Favoritos
        .FirstOrDefaultAsync(f =>
            f.UsuarioId == usuarioId &&
            f.ProdutoId == produtoId
        );

    if (favorito == null)
    {
        return NotFound(new
        {
            mensagem = "Produto não encontrado nos favoritos."
        });
    }

    // Remove o favorito
    _context.Favoritos.Remove(favorito);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Produto removido dos favoritos!"
    });
}
}