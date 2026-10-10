namespace LojaRoupas.API.Models;

public class ItemPedido
{
    public int Id { get; set; }

    public int PedidoId { get; set; }

    public int ProdutoId { get; set; }

    public int Quantidade { get; set; }

    public string Tamanho { get; set; } = string.Empty;

    public string Cor { get; set; } = string.Empty;

    public decimal PrecoUnitario { get; set; }
}
