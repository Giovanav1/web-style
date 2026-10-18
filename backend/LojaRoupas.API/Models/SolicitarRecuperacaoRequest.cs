using System.ComponentModel.DataAnnotations;

namespace LojaRoupas.API.Models;

public class SolicitarRecuperacaoRequest
{
    [Required(ErrorMessage = "Informe seu e-mail.")]
    [EmailAddress(ErrorMessage = "E-mail inválido.")]
    public string Email { get; set; } = string.Empty;
}