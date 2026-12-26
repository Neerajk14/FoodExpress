using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateReviewDto
{
    [Required]
    public Guid OrderId { get; set; }

    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5")]
    public int Rating { get; set; }

    [StringLength(500)]
    public string? Comment { get; set; }
}