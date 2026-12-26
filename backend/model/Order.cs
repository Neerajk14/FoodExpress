using backend.Enums;

namespace backend.Model;

public class Order
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CustomerId { get; set; }

    public Guid RestaurantId { get; set; }

    public Guid? DeliveryPartnerId { get; set; }

    public Guid DeliveryAddressId { get; set; }

    public decimal SubTotal { get; set; }

    public decimal DeliveryFee { get; set; }

    public decimal Tax { get; set; }

    public decimal TotalAmount { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? DeliveredAt { get; set; }

    // Navigation properties
    public User Customer { get; set; } = null!;

    public Restaurant Restaurant { get; set; } = null!;

public DeliveryPartner? DeliveryPartner { get; set; }
    public Address DeliveryAddress { get; set; } = null!;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}