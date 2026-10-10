namespace LojaRoupas.API.Models;

public class Produto
{
    public int Id { get; set; }

    public string Nome { get; set; } = string.Empty;

    public string Categoria { get; set; } = string.Empty;

    public decimal Preco { get; set; }

    public string Imagem { get; set; } = string.Empty;

    public string ImagemHover { get; set; } = string.Empty;

    public List<string> Tamanhos { get; set; } = new();

    public List<string> Cores { get; set; } = new();

    public DateTime Data { get; set; }
}