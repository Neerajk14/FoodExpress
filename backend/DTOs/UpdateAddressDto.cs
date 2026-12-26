namespace backend.DTOs;
using System.ComponentModel.DataAnnotations;
public class UpdateAddressDto
{
    [StringLength(200)]
    public string AddressLine { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string Pincode { get; set; } = string.Empty;
    public string AddressType { get; set; } = string.Empty;
    [StringLength(150)]
public string? Landmark { get; set; }
    public double Latitude { get; set; }
    public double Longitude { get; set; }
}