using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class AddToCartDto
{
    [Required]
    public Guid RestaurantId { get; set; }

    [Required]
    public Guid FoodItemId { get; set; }

    [Range(1, 50)]
    public int Quantity { get; set; } = 1;
}