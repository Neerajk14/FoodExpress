using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations;

/// <inheritdoc />
public partial class _20261223202228_MakeDeliveryRequestPartnerOptional : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_DeliveryRequests_DeliveryPartners_PartnerId",
            table: "DeliveryRequests");

        migrationBuilder.AlterColumn<Guid>(
            name: "PartnerId",
            table: "DeliveryRequests",
            type: "uuid",
            nullable: true,
            oldClrType: typeof(Guid),
            oldType: "uuid");

        migrationBuilder.AddForeignKey(
            name: "FK_DeliveryRequests_DeliveryPartners_PartnerId",
            table: "DeliveryRequests",
            column: "PartnerId",
            principalTable: "DeliveryPartners",
            principalColumn: "Id");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_DeliveryRequests_DeliveryPartners_PartnerId",
            table: "DeliveryRequests");

        migrationBuilder.AlterColumn<Guid>(
            name: "PartnerId",
            table: "DeliveryRequests",
            type: "uuid",
            nullable: false,
            defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
            oldClrType: typeof(Guid),
            oldType: "uuid",
            oldNullable: true);

        migrationBuilder.AddForeignKey(
            name: "FK_DeliveryRequests_DeliveryPartners_PartnerId",
            table: "DeliveryRequests",
            column: "PartnerId",
            principalTable: "DeliveryPartners",
            principalColumn: "Id",
            onDelete: ReferentialAction.Cascade);
    }
}
