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
public class PagamentosController : ControllerBase
{
    private readonly AppDbContext _context;

    public PagamentosController(AppDbContext context)
    {
        _context = context;
    }

    // POST: api/pagamentos/1
    [HttpPost("{pedidoId}")]
    public async Task<IActionResult> Pagar(
        int pedidoId,
        string formaPagamento)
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

        // Procura o pedido e verifica se pertence ao usuário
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
        // Apenas pedidos pendentes podem receber pagamento
if (pedido.Status != "Pendente")
{
    return BadRequest(new
    {
        mensagem = "Este pedido não está disponível para pagamento."
    });
}

        // Verifica se esse pedido já possui pagamento
        var jaFoiPago = await _context.Pagamentos
            .AnyAsync(p =>
                p.PedidoId == pedidoId &&
                p.Status == "Pago"
            );

        if (jaFoiPago)
        {
            return BadRequest(new
            {
                mensagem = "Este pedido já foi pago."
            });
        }

        // Formas de pagamento permitidas
        var formasPermitidas = new[]
        {
            "PIX",
            "Cartão",
            "Boleto"
        };

        if (!formasPermitidas.Contains(
            formaPagamento,
            StringComparer.OrdinalIgnoreCase))
        {
            return BadRequest(new
            {
                mensagem = "Forma de pagamento inválida."
            });
        }

        // Cria o pagamento
        var pagamento = new Pagamento
        {
            PedidoId = pedido.Id,
            UsuarioId = usuarioId,

            // O valor vem do pedido!
            Valor = pedido.ValorTotal,

            FormaPagamento = formaPagamento,
            Status = "Pago",
            DataPagamento = DateTime.Now
        };

        _context.Pagamentos.Add(pagamento);

        // Atualiza também o status do pedido
        pedido.Status = "Pago";

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensagem = "Pagamento realizado com sucesso!",
            pagamento.Id,
            pagamento.PedidoId,
            pagamento.Valor,
            pagamento.FormaPagamento,
            pagamento.Status,
            pagamento.DataPagamento
        });
    }
    // GET: api/pagamentos
[HttpGet]
public async Task<IActionResult> Listar()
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

    // Busca somente os pagamentos do usuário logado
    var pagamentos = await _context.Pagamentos
        .Where(p => p.UsuarioId == usuarioId)
        .OrderByDescending(p => p.DataPagamento)
        .Select(p => new
        {
            p.Id,
            p.PedidoId,
            p.Valor,
            p.FormaPagamento,
            p.Status,
            p.DataPagamento
        })
        .ToListAsync();

    return Ok(pagamentos);
}
}