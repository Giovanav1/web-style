namespace LojaRoupas.API.Models;

public class RecuperacaoSenha
{
    public int Id { get; set; }

    public int UsuarioId { get; set; }

    public string TokenHash { get; set; } = string.Empty;

    public DateTime DataExpiracao { get; set; }

    public bool Utilizado { get; set; } = false;

    public Usuario Usuario { get; set; } = null!;
}