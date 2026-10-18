using LojaRoupas.API.Data;
using LojaRoupas.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;

namespace LojaRoupas.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsuariosController : ControllerBase


{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public UsuariosController(
        AppDbContext context,
        IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

  // POST: api/usuarios
[AllowAnonymous]
[HttpPost]
public async Task<IActionResult> Cadastrar(
    [FromBody] CadastroRequest cadastro)
{
    var nome = cadastro.Nome?.Trim();
    var email = cadastro.Email?.Trim().ToLowerInvariant();
    var senha = cadastro.Senha;

    if (string.IsNullOrWhiteSpace(nome) || nome.Length < 2)
    {
        return BadRequest(new
        {
            mensagem = "Informe um nome válido."
        });
    }

    if (string.IsNullOrWhiteSpace(email))
    {
        return BadRequest(new
        {
            mensagem = "Informe um e-mail válido."
        });
    }

    if (string.IsNullOrWhiteSpace(senha) || senha.Length < 8)
    {
        return BadRequest(new
        {
            mensagem = "A senha deve ter pelo menos 8 caracteres."
        });
    }

    var emailJaExiste = await _context.Usuarios
        .AnyAsync(u => u.Email.ToLower() == email);

    if (emailJaExiste)
    {
        return BadRequest(new
        {
            mensagem = "Este e-mail já está cadastrado."
        });
    }

    var usuario = new Usuario
    {
        Nome = nome,
        Email = email,
        Senha = BCrypt.Net.BCrypt.HashPassword(senha),
        DataCadastro = DateTime.UtcNow
    };

    _context.Usuarios.Add(usuario);
    await _context.SaveChangesAsync();

    return Ok(new
    {
        mensagem = "Conta criada com sucesso!",
        usuario.Id,
        usuario.Nome,
        usuario.Email,
        usuario.DataCadastro
    });
}

    // POST: api/usuarios/login
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequest login)
    {
        // Procura o usuário pelo e-mail
        var usuario = await _context.Usuarios
            .FirstOrDefaultAsync(u => u.Email == login.Email);

        if (usuario == null)
        {
            return Unauthorized(new
            {
                mensagem = "E-mail ou senha inválidos."
            });
        }

        // Verifica a senha
        var senhaCorreta = BCrypt.Net.BCrypt.Verify(
            login.Senha,
            usuario.Senha
        );

        if (!senhaCorreta)
        {
            return Unauthorized(new
            {
                mensagem = "E-mail ou senha inválidos."
            });
        }

        // Informações armazenadas dentro do token
        var claims = new[]
        {
            new Claim(
                ClaimTypes.NameIdentifier,
                usuario.Id.ToString()
            ),

            new Claim(
                ClaimTypes.Name,
                usuario.Nome
            ),

            new Claim(
                ClaimTypes.Email,
                usuario.Email
            )
        };

        // Pega a chave configurada no appsettings.json
        var chave = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(
                _configuration["Jwt:Key"]!
            )
        );

        // Cria a assinatura do token
        var credenciais = new SigningCredentials(
            chave,
            SecurityAlgorithms.HmacSha256
        );

        // Cria o JWT
        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(2),
            signingCredentials: credenciais
        );

        // Transforma o JWT em texto
        var tokenGerado = new JwtSecurityTokenHandler()
            .WriteToken(token);

        // Retorna o token para o usuário
                return Ok(new
        {
            mensagem = "Login realizado com sucesso!",
            token = tokenGerado,

            usuario = new
            {
                usuario.Id,
                usuario.Nome,
                usuario.Email
            }
        });
    }

    // GET: api/usuarios/perfil
    [Authorize]
    [HttpGet("perfil")]
    public IActionResult Perfil()
    {
        return Ok(new
        {
            mensagem = "Você está autenticado!",
            id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
            nome = User.FindFirst(ClaimTypes.Name)?.Value,
            email = User.FindFirst(ClaimTypes.Email)?.Value
        });
    }
}