using LojaRoupas.API.Models;
using Microsoft.EntityFrameworkCore;

namespace LojaRoupas.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Produto> Produtos { get; set; }
    public DbSet<Usuario> Usuarios { get; set; }
    public DbSet<Favorito> Favoritos { get; set; }
    public DbSet<ItemCarrinho> ItensCarrinho { get; set; }
    public DbSet<Pedido> Pedidos { get; set; }
    public DbSet<ItemPedido> ItensPedido { get; set; }
    public DbSet<Avaliacao> Avaliacoes { get; set; }
    public DbSet<Pagamento> Pagamentos { get; set; }
    public DbSet<RecuperacaoSenha> RecuperacoesSenha { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Produto>()
            .Property(p => p.Preco)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Usuario>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Pedido>()
            .Property(p => p.ValorTotal)
            .HasPrecision(10, 2);

        modelBuilder.Entity<ItemPedido>()
            .Property(i => i.PrecoUnitario)
            .HasPrecision(10, 2);

        modelBuilder.Entity<Pagamento>()
            .Property(p => p.Valor)
            .HasPrecision(10, 2);

            // Configuração da recuperação de senha
modelBuilder.Entity<RecuperacaoSenha>()
    .HasOne(r => r.Usuario)
    .WithMany()
    .HasForeignKey(r => r.UsuarioId)
    .OnDelete(DeleteBehavior.Cascade);

modelBuilder.Entity<RecuperacaoSenha>()
    .HasIndex(r => r.TokenHash)
    .IsUnique();
    }

}