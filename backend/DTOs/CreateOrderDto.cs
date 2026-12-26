using System.ComponentModel.DataAnnotations;
using backend.Enums;

namespace backend.DTOs;

public class CreateOrderDto
{
    [Required]
    public Guid RestaurantId { get; set; }

    [Required]
    public Guid DeliveryAddressId { get; set; }

    [Required]
    [MinLength(1, ErrorMessage = "At least one food item is required")]
    public List<CreateOrderItemDto> Items { get; set; } = new();

    public PaymentMethod PaymentMethod { get; set; } = PaymentMethod.CashOnDelivery;
}

public class CreateOrderItemDto
{
    [Required]
    public Guid FoodItemId { get; set; }

    [Range(1, 50, ErrorMessage = "Quantity must be between 1 and 50")]
    public int Quantity { get; set; }
}