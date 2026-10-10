namespace LojaRoupas.API.Models;

public class ItemCarrinho
{
    public int Id { get; set; }

    public int UsuarioId { get; set; }

    public int ProdutoId { get; set; }

    public int Quantidade { get; set; }

    public string Tamanho { get; set; } = string.Empty;

    public string Cor { get; set; } = string.Empty;
}
