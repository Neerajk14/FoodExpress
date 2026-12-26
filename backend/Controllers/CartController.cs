using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using backend.data;
using backend.Model;
using backend.DTOs;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer")]
public class CartController : ControllerBase
{
    private readonly AppDbContext _context;

    public CartController(AppDbContext context)
    {
        _context = context;
    }
    [HttpPost("add")]
public async Task<IActionResult> AddToCart(AddToCartDto dto)
{
    if (dto.Quantity < 1 || dto.Quantity > 50)
    return BadRequest("Quantity must be between 1 and 50");
    // Get logged-in customer ID
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    // Check restaurant availability
    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r =>
            r.Id == dto.RestaurantId &&
            r.IsApproved &&
            r.IsOpen &&
            r.AcceptingOrders);

    if (restaurant == null)
        return BadRequest("Restaurant is not available");

    // Check food item availability
    var foodItem = await _context.FoodItems
        .Include(f => f.Category)
        .FirstOrDefaultAsync(f =>
            f.Id == dto.FoodItemId &&
            f.RestaurantId == dto.RestaurantId &&
            f.IsAvailable &&
            f.Category.IsActive);

    if (foodItem == null)
        return BadRequest("Food item is not available");

    // Find customer's existing cart
    var cart = await _context.Carts
        .Include(c => c.CartItems)
        .FirstOrDefaultAsync(c => c.CustomerId == customerId);

    // Create new cart if not exists
    if (cart == null)
    {
        cart = new Cart
        {
            CustomerId = customerId,
            RestaurantId = dto.RestaurantId
        };

        _context.Carts.Add(cart);
    }
    else if (cart.RestaurantId != dto.RestaurantId)
    {
          if (cart.CartItems.Count >0)
    {
        return BadRequest(new
        {
            Message = "Your cart contains items from another restaurant. Clear your cart first."
        });
    }

    cart.RestaurantId = dto.RestaurantId;
    }

    // Check if item already exists
    var existingItem = cart.CartItems
        .FirstOrDefault(i => i.FoodItemId == dto.FoodItemId);

    if (existingItem != null)
    {
        if (existingItem.Quantity + dto.Quantity > 50)
            return BadRequest("Maximum quantity allowed is 50");

        existingItem.Quantity += dto.Quantity;
    }
   else
{
    _context.CartItems.Add(new CartItem
    {
        CartId = cart.Id,
        FoodItemId = dto.FoodItemId,
        Quantity = dto.Quantity
    });
}

    cart.UpdatedAt = DateTime.UtcNow;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Item added to cart successfully",
        CartId = cart.Id,
        RestaurantId = cart.RestaurantId,
        FoodItemId = dto.FoodItemId,
        Quantity = cart.CartItems.First(i => i.FoodItemId == dto.FoodItemId).Quantity
    });
}

[HttpGet]
public async Task<IActionResult> GetCart()
{
    // Get logged-in customer ID
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    // Get customer's cart
    var cart = await _context.Carts
        .Include(c => c.Restaurant)
        .Include(c => c.CartItems)
            .ThenInclude(ci => ci.FoodItem)
        .FirstOrDefaultAsync(c => c.CustomerId == customerId);

    if (cart == null)
    {
        return Ok(new
        {
            Message = "Cart is empty",
            Items = new List<object>(),
            SubTotal = 0m,
            TotalItems = 0
        });
    }

    // Calculate subtotal
    var items = cart.CartItems.Select(ci => new
    {
        CartItemId = ci.Id,
        FoodItemId = ci.FoodItemId,
        FoodName = ci.FoodItem.Name,
        Price = ci.FoodItem.Price,
        Quantity = ci.Quantity,
        TotalPrice = ci.FoodItem.Price * ci.Quantity,
        ImageUrl = ci.FoodItem.ImageUrl
    }).ToList();

    decimal subTotal = items.Sum(i => i.TotalPrice);

    return Ok(new
    {
        CartId = cart.Id,
        RestaurantId = cart.RestaurantId,
        RestaurantName = cart.Restaurant.Name,
        Items = items,
        SubTotal = subTotal,
        TotalItems = items.Sum(i => i.Quantity)
    });
}
[HttpPut("update/{cartItemId:guid}")]
public async Task<IActionResult> UpdateCartItem(
    Guid cartItemId,
    UpdateCartItemDto dto)
{
    // Get logged-in customer ID
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    // Find customer's cart item
    var cartItem = await _context.CartItems
        .Include(ci => ci.Cart)
        .FirstOrDefaultAsync(ci =>
            ci.Id == cartItemId &&
            ci.Cart.CustomerId == customerId);

    if (cartItem == null)
        return NotFound("Cart item not found");

    // Update quantity
    cartItem.Quantity = dto.Quantity;
    cartItem.Cart.UpdatedAt = DateTime.UtcNow;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Cart quantity updated successfully",
        CartItemId = cartItem.Id,
        Quantity = cartItem.Quantity
    });
}
[HttpDelete("remove/{cartItemId:guid}")]
public async Task<IActionResult> RemoveCartItem(Guid cartItemId)
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    var cartItem = await _context.CartItems
        .Include(ci => ci.Cart)
        .FirstOrDefaultAsync(ci =>
            ci.Id == cartItemId &&
            ci.Cart.CustomerId == customerId);

    if (cartItem == null)
        return NotFound("Cart item not found");

    _context.CartItems.Remove(cartItem);

    cartItem.Cart.UpdatedAt = DateTime.UtcNow;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Item removed from cart successfully"
    });
}
[HttpDelete("clear")]
public async Task<IActionResult> ClearCart()
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    var cart = await _context.Carts
        .Include(c => c.CartItems)
        .FirstOrDefaultAsync(c => c.CustomerId == customerId);

    if (cart == null)
        return NotFound("Cart not found");

    _context.CartItems.RemoveRange(cart.CartItems);

    cart.UpdatedAt = DateTime.UtcNow;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Cart cleared successfully"
    });
}
}