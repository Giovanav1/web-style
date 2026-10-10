using LojaRoupas.API.Data;
using LojaRoupas.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LojaRoupas.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProdutosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/produtos
    [HttpGet]
    public async Task<IActionResult> ObterTodos()
    {
        var produtos = await _context.Produtos.ToListAsync();

        return Ok(produtos);
    }

    // GET: api/produtos/1
    [HttpGet("{id}")]
    public async Task<IActionResult> ObterPorId(int id)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)
        {
            return NotFound(new
            {
                mensagem = $"Produto com ID {id} não foi encontrado."
            });
        }

        return Ok(produto);
    }

    // POST: api/produtos
    [HttpPost]
    public async Task<IActionResult> Criar(Produto produto)
    {
        _context.Produtos.Add(produto);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(ObterPorId),
            new { id = produto.Id },
            produto
        );
    }

    // PUT: api/produtos/1
    [HttpPut("{id}")]
    public async Task<IActionResult> Atualizar(int id, Produto produto)
    {
        if (id != produto.Id)
        {
            return BadRequest(new
            {
                mensagem = "O ID da URL é diferente do ID do produto."
            });
        }

        var produtoExistente = await _context.Produtos.FindAsync(id);

        if (produtoExistente == null)
        {
            return NotFound(new
            {
                mensagem = $"Produto com ID {id} não foi encontrado."
            });
        }

        produtoExistente.Nome = produto.Nome;
        produtoExistente.Categoria = produto.Categoria;
        produtoExistente.Preco = produto.Preco;
        produtoExistente.Imagem = produto.Imagem;
        produtoExistente.ImagemHover = produto.ImagemHover;
        produtoExistente.Tamanhos = produto.Tamanhos;
        produtoExistente.Cores = produto.Cores;
        produtoExistente.Data = produto.Data;


        await _context.SaveChangesAsync();

        return Ok(produtoExistente);
    }

    // DELETE: api/produtos/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)
        {
            return NotFound(new
            {
                mensagem = $"Produto com ID {id} não foi encontrado."
            });
        }

        _context.Produtos.Remove(produto);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}