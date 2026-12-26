namespace backend.Model;

public class OrderItem
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid OrderId { get; set; }

    public Guid FoodItemId { get; set; }

    public string FoodName { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public int Quantity { get; set; }

    public decimal TotalPrice { get; set; }

    // Navigation properties
    public Order Order { get; set; } = null!;

    public FoodItem FoodItem { get; set; } = null!;
}