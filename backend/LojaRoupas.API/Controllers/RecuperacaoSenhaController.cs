
using LojaRoupas.API.Data;
using LojaRoupas.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;
using System.Text;

namespace LojaRoupas.API.Controllers;

[ApiController]
[Route("api/recuperacao-senha")]
[AllowAnonymous]
public class RecuperacaoSenhaController : ControllerBase
{
    private readonly AppDbContext _context;

    public RecuperacaoSenhaController(AppDbContext context)
    {
        _context = context;
    }

    // POST: api/recuperacao-senha/solicitar
    [HttpPost("solicitar")]
    public async Task<IActionResult> Solicitar(
        [FromBody] SolicitarRecuperacaoRequest request)
    {
        const string mensagem =
            "Se o e-mail estiver cadastrado, você receberá instruções para recuperar sua senha.";

        var email = request.Email.Trim().ToLowerInvariant();

        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

        if (usuario == null)
        {
            return Ok(new { mensagem });
        }

        // Gera 32 bytes aleatórios seguros
        var bytes = RandomNumberGenerator.GetBytes(32);

        // Token que será enviado no link
        var token = Convert.ToHexString(bytes);

        // Guarda somente o hash no banco
        var tokenHash = GerarHash(token);

        // Invalida solicitações anteriores
        var anteriores = await _context.RecuperacoesSenha
            .Where(r => r.UsuarioId == usuario.Id && !r.Utilizado)
            .ToListAsync();

        foreach (var anterior in anteriores)
        {
            anterior.Utilizado = true;
        }

        var recuperacao = new RecuperacaoSenha
        {
            UsuarioId = usuario.Id,
            TokenHash = tokenHash,
            DataExpiracao = DateTime.UtcNow.AddMinutes(15),
            Utilizado = false
        };

        _context.RecuperacoesSenha.Add(recuperacao);
        await _context.SaveChangesAsync();

        // Na próxima etapa, enviaremos o link por e-mail.
        // Não retornar o token na resposta da API.

        return Ok(new { mensagem });
    }

    // POST: api/recuperacao-senha/redefinir
    [HttpPost("redefinir")]
    public async Task<IActionResult> Redefinir(
        [FromBody] RedefinirSenhaRequest request)
    {
        var tokenHash = GerarHash(request.Token);

        var recuperacao = await _context.RecuperacoesSenha
            .Include(r => r.Usuario)
            .FirstOrDefaultAsync(r =>
                r.TokenHash == tokenHash &&
                !r.Utilizado &&
                r.DataExpiracao > DateTime.UtcNow);

        if (recuperacao == null)
        {
            return BadRequest(new
            {
                mensagem = "Link inválido ou expirado."
            });
        }

        // Protege a nova senha
        recuperacao.Usuario.Senha =
            BCrypt.Net.BCrypt.HashPassword(request.NovaSenha);

        // Marca o token como utilizado
        recuperacao.Utilizado = true;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            mensagem = "Senha redefinida com sucesso!"
        });
    }

    private static string GerarHash(string valor)
    {
        var bytes = SHA256.HashData(
            Encoding.UTF8.GetBytes(valor)
        );

        return Convert.ToHexString(bytes);
    }
}
