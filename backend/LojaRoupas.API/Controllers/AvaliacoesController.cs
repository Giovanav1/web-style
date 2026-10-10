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
public class AvaliacoesController : ControllerBase
{
    private readonly AppDbContext _context;

    public AvaliacoesController(AppDbContext context)
    {
        _context = context;
    }

   // POST: api/avaliacoes
[HttpPost]
public async Task<IActionResult> Adicionar(Avaliacao avaliacao)
{
    // Descobre o usuário através do JWT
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
        .AnyAsync(p => p.Id == avaliacao.ProdutoId);

    if (!produtoExiste)
    {
        return NotFound(new
        {
            mensagem = "Produto não encontrado."
        });
    }

    // Verifica se este usuário já avaliou este produto
    var jaAvaliou = await _context.Avaliacoes
        .AnyAsync(a =>
            a.UsuarioId == usuarioId &&
            a.ProdutoId == avaliacao.ProdutoId
        );

    if (jaAvaliou)
    {
        return BadRequest(new
        {
            mensagem = "Você já avaliou este produto."
        });
    }

    // A nota deve estar entre 1 e 5
    if (avaliacao.Nota < 1 || avaliacao.Nota > 5)
    {
        return BadRequest(new
        {
            mensagem = "A nota deve estar entre 1 e 5."
        });
    }

    // O usuário vem do token, não do formulário
    avaliacao.UsuarioId = usuarioId;
    avaliacao.DataAvaliacao = DateTime.Now;

    _context.Avaliacoes.Add(avaliacao);
    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Avaliação cadastrada com sucesso!",
        avaliacao.Id,
        avaliacao.ProdutoId,
        avaliacao.Nota,
        avaliacao.Comentario,
        avaliacao.DataAvaliacao
    });
}
    // PUT: api/avaliacoes/1
[HttpPut("{id}")]
public async Task<IActionResult> Editar(int id, Avaliacao dados)
{
    // Descobre o usuário através do JWT
    var usuarioIdTexto = User.FindFirst(
        ClaimTypes.NameIdentifier
    )?.Value;

    if (usuarioIdTexto == null)
    {
        return Unauthorized();
    }

    int usuarioId = int.Parse(usuarioIdTexto);

    // Verifica se a nova nota está entre 1 e 5
    if (dados.Nota < 1 || dados.Nota > 5)
    {
        return BadRequest(new
        {
            mensagem = "A nota deve estar entre 1 e 5."
        });
    }

    // Procura a avaliação e garante que pertence ao usuário logado
    var avaliacao = await _context.Avaliacoes
        .FirstOrDefaultAsync(a =>
            a.Id == id &&
            a.UsuarioId == usuarioId
        );

    if (avaliacao == null)
    {
        return NotFound(new
        {
            mensagem = "Avaliação não encontrada."
        });
    }

    // Altera somente nota e comentário
    avaliacao.Nota = dados.Nota;
    avaliacao.Comentario = dados.Comentario;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Avaliação atualizada com sucesso!",
        avaliacao.Id,
        avaliacao.ProdutoId,
        avaliacao.Nota,
        avaliacao.Comentario,
        avaliacao.DataAvaliacao
    });
}
// DELETE: api/avaliacoes/1
[HttpDelete("{id}")]
public async Task<IActionResult> Excluir(int id)
{
    // Descobre o usuário através do JWT
    var usuarioIdTexto = User.FindFirst(
        ClaimTypes.NameIdentifier
    )?.Value;

    if (usuarioIdTexto == null)
    {
        return Unauthorized();
    }

    int usuarioId = int.Parse(usuarioIdTexto);

    // Procura a avaliação e verifica se pertence ao usuário logado
    var avaliacao = await _context.Avaliacoes
        .FirstOrDefaultAsync(a =>
            a.Id == id &&
            a.UsuarioId == usuarioId
        );

    if (avaliacao == null)
    {
        return NotFound(new
        {
            mensagem = "Avaliação não encontrada."
        });
    }

    // Remove a avaliação
    _context.Avaliacoes.Remove(avaliacao);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Avaliação excluída com sucesso!"
    });
}
    // GET: api/avaliacoes/produto/3
[AllowAnonymous]
[HttpGet("produto/{produtoId}")]
public async Task<IActionResult> ListarPorProduto(int produtoId)
{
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

    // Busca as avaliações e o nome dos usuários
    var avaliacoes = await _context.Avaliacoes
        .Where(a => a.ProdutoId == produtoId)
        .Join(
            _context.Usuarios,
            avaliacao => avaliacao.UsuarioId,
            usuario => usuario.Id,
            (avaliacao, usuario) => new
            {
                avaliacao.Id,
                Usuario = usuario.Nome,
                avaliacao.Nota,
                avaliacao.Comentario,
                avaliacao.DataAvaliacao
            }
        )
        .OrderByDescending(a => a.DataAvaliacao)
        .ToListAsync();

    // Calcula a média das notas
    double media = 0;

    if (avaliacoes.Count > 0)
    {
        media = avaliacoes.Average(a => a.Nota);
    }

    return Ok(new
    {
        produtoId,
        media,
        quantidadeAvaliacoes = avaliacoes.Count,
        avaliacoes
    });
}

}