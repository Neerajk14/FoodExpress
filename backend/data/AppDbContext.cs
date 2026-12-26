using Microsoft.EntityFrameworkCore;
using backend.Model;
namespace backend.data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }
    public DbSet<User> Users { get; set; }

    public DbSet<Address> Addresses { get; set; }
    public DbSet<Restaurant> Restaurants { get; set; }
    public DbSet<FoodCategory> FoodCategories { get; set; }

    public DbSet<FoodItem> FoodItems { get; set; }
    public DbSet<Order> Orders { get; set; }

    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<DeliveryPartner> DeliveryPartners { get; set; }
    public DbSet<DeliveryRequest> DeliveryRequests { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<Review> Reviews { get; set; }
    public DbSet<Cart> Carts { get; set; }

    public DbSet<CartItem> CartItems { get; set; }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // One active cart per customer
        modelBuilder.Entity<Cart>()
            .HasIndex(c => c.CustomerId)
            .IsUnique();

        // Cart - Customer relationship
        modelBuilder.Entity<Cart>()
            .HasOne(c => c.Customer)
            .WithMany()
            .HasForeignKey(c => c.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        // Cart - Restaurant relationship
        modelBuilder.Entity<Cart>()
            .HasOne(c => c.Restaurant)
            .WithMany()
            .HasForeignKey(c => c.RestaurantId)
            .OnDelete(DeleteBehavior.Restrict);

        // Cart - CartItems relationship
        modelBuilder.Entity<Cart>()
            .HasMany(c => c.CartItems)
            .WithOne(ci => ci.Cart)
            .HasForeignKey(ci => ci.CartId)
            .OnDelete(DeleteBehavior.Cascade);

        // CartItem - FoodItem relationship
        modelBuilder.Entity<CartItem>()
            .HasOne(ci => ci.FoodItem)
            .WithMany()
            .HasForeignKey(ci => ci.FoodItemId)
            .OnDelete(DeleteBehavior.Restrict);

        // One food item only once per cart
        modelBuilder.Entity<CartItem>()
            .HasIndex(ci => new { ci.CartId, ci.FoodItemId })
            .IsUnique();

        modelBuilder.Entity<User>()
           .HasIndex(u => u.Email)
           .IsUnique();

        modelBuilder.Entity<DeliveryPartner>()
           .HasIndex(d => d.UserId)
           .IsUnique();

        modelBuilder.Entity<Review>()
           .HasIndex(r => r.OrderId)
           .IsUnique();

        modelBuilder.Entity<User>()
           .Property(u => u.Role)
           .HasConversion<string>();

        modelBuilder.Entity<Order>()
            .Property(o => o.Status)
            .HasConversion<string>();

        modelBuilder.Entity<DeliveryRequest>()
            .Property(d => d.Status)
            .HasConversion<string>();

        modelBuilder.Entity<Payment>()
            .Property(p => p.Status)
            .HasConversion<string>();

        modelBuilder.Entity<Payment>()
            .Property(p => p.PaymentMethod)
            .HasConversion<string>();

        modelBuilder.Entity<FoodItem>()
           .Property(f => f.Price)
           .HasPrecision(10, 2);

        modelBuilder.Entity<Order>()
            .Property(o => o.TotalAmount)
            .HasPrecision(10, 2);
    }
}