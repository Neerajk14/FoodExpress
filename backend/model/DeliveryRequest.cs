using backend.Enums;

namespace backend.Model;

public class DeliveryRequest
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid OrderId { get; set; }

    public Guid? PartnerId { get; set; }

    public DeliveryRequestStatus Status { get; set; } =
        DeliveryRequestStatus.Pending;

    public DateTime ExpiresAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? RespondedAt { get; set; }

    // Navigation properties
    public Order Order { get; set; } = null!;

    public DeliveryPartner? Partner { get; set; } = null!;
}