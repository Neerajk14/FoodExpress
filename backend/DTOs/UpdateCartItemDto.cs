using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class UpdateCartItemDto
{
    [Range(1, 50, ErrorMessage = "Quantity must be between 1 and 50")]
    public int Quantity { get; set; }
}