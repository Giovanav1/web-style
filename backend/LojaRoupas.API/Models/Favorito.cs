namespace LojaRoupas.API.Models;

public class Favorito
{
    public int Id { get; set; }

    public int UsuarioId { get; set; }

    public int ProdutoId { get; set; }
}