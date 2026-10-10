namespace LojaRoupas.API.Models;

public class Pedido
{
    public int Id { get; set; }

    public int UsuarioId { get; set; }

    public decimal ValorTotal { get; set; }

    public string Status { get; set; } = "Pendente";

    public DateTime DataPedido { get; set; } = DateTime.Now;
}