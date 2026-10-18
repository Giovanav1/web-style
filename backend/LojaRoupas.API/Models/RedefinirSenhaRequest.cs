using System.ComponentModel.DataAnnotations;

namespace LojaRoupas.API.Models;

public class RedefinirSenhaRequest
{
    [Required(ErrorMessage = "Informe o token.")]
    public string Token { get; set; } = string.Empty;

    [Required(ErrorMessage = "Informe a nova senha.")]
    [MinLength(8, ErrorMessage = "A senha deve ter pelo menos 8 caracteres.")]
    public string NovaSenha { get; set; } = string.Empty;
}