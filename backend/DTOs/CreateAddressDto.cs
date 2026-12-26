
using System.ComponentModel.DataAnnotations;

namespace backend.DTOs;

public class CreateAddressDto
{
    [Required]
    [StringLength(200)]
    public string AddressLine { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string City { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string State { get; set; } = string.Empty;
    [StringLength(150)]
    public string? Landmark { get; set; }
    [Required]
    [RegularExpression(@"^[0-9]{6}$",
        ErrorMessage = "Pincode must contain exactly 6 digits")]
    public string Pincode { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(Home|Work|Other)$",
        ErrorMessage = "Address type must be Home, Work or Other")]
    public string AddressType { get; set; } = "Home";

    [Range(-90, 90)]
    public double Latitude { get; set; }

    [Range(-180, 180)]
    public double Longitude { get; set; }

    public bool IsDefault { get; set; } = false;
}
