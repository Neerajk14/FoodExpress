namespace backend.Model;

public class DeliveryPartner
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid UserId { get; set; }

    public string VehicleType { get; set; } = string.Empty;

    public string VehicleNumber { get; set; } = string.Empty;

    public bool IsOnline { get; set; } = false;

    public bool IsVerified { get; set; } = false;

    public double? Latitude { get; set; }

    public double? Longitude { get; set; }

    public DateTime? LastLocationUpdatedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public User User { get; set; } = null!;
}