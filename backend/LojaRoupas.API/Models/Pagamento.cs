namespace LojaRoupas.API.Models;

public class Pagamento
{
    public int Id { get; set; }

    public int PedidoId { get; set; }

    public int UsuarioId { get; set; }

    public decimal Valor { get; set; }

    public string FormaPagamento { get; set; } = string.Empty;

    public string Status { get; set; } = "Pendente";

    public DateTime DataPagamento { get; set; } = DateTime.Now;
}
