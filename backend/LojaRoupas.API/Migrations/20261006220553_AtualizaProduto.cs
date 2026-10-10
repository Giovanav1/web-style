using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LojaRoupas.API.Migrations
{
    /// <inheritdoc />
    public partial class AtualizaProduto : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
    name: "Descricao",
    table: "Produtos");

migrationBuilder.AddColumn<string>(
    name: "Tamanhos",
    table: "Produtos",
    type: "nvarchar(max)",
    nullable: false,
    defaultValue: "[]");

            migrationBuilder.AlterColumn<decimal>(
                name: "Preco",
                table: "Produtos",
                type: "decimal(10,2)",
                precision: 10,
                scale: 2,
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AddColumn<string>(
                name: "Cores",
                table: "Produtos",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "[]");

            migrationBuilder.AddColumn<DateTime>(
                name: "Data",
                table: "Produtos",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "Imagem",
                table: "Produtos",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ImagemHover",
                table: "Produtos",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Cores",
                table: "Produtos");

            migrationBuilder.DropColumn(
                name: "Data",
                table: "Produtos");

            migrationBuilder.DropColumn(
                name: "Imagem",
                table: "Produtos");

            migrationBuilder.DropColumn(
                name: "ImagemHover",
                table: "Produtos");

        migrationBuilder.DropColumn(
    name: "Tamanhos",
    table: "Produtos");

migrationBuilder.AddColumn<string>(
    name: "Descricao",
    table: "Produtos",
    type: "nvarchar(max)",
    nullable: false,
    defaultValue: "");

                migrationBuilder.DropColumn(
    name: "Descricao",
    table: "Produtos");

            migrationBuilder.AlterColumn<decimal>(
                name: "Preco",
                table: "Produtos",
                type: "decimal(18,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(10,2)",
                oldPrecision: 10,
                oldScale: 2);

            migrationBuilder.AddColumn<string>(
    name: "Tamanhos",
    table: "Produtos",
    type: "nvarchar(max)",
    nullable: false,
    defaultValue: "[]");
        }
    }
}
