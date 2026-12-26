namespace backend.Model;

public class FoodCategory
{
    public Guid Id { get; set; } = Guid.NewGuid();
 public Guid RestaurantId { get; set; }
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public ICollection<FoodItem> FoodItems { get; set; } = new List<FoodItem>();
}