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
[Authorize(Roles = "RestaurantOwner")]
public class FoodItemController : ControllerBase
{
    private readonly AppDbContext _context;

    public FoodItemController(AppDbContext context)
    {
        _context = context;
    }

    // Create Food Item
    [HttpPost("create")]
    public async Task<IActionResult> CreateFoodItem(
        CreateFoodItemDto dto)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        if (!restaurant.IsApproved)
            return BadRequest("Restaurant is not approved");

        if (dto.Price <= 0)
            return BadRequest("Price must be greater than zero");

        var category = await _context.FoodCategories
            .FirstOrDefaultAsync(c =>
                c.Id == dto.CategoryId &&
                c.RestaurantId == restaurant.Id &&
                c.IsActive);

        if (category == null)
            return BadRequest("Invalid or inactive category");

        var foodItem = new FoodItem
        {
            RestaurantId = restaurant.Id,
            CategoryId = dto.CategoryId,
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            ImageUrl = dto.ImageUrl,
            IsVegetarian = dto.IsVegetarian,
            IsAvailable = true
        };

        _context.FoodItems.Add(foodItem);

        await _context.SaveChangesAsync();

       return Ok(new
{
    message = "Food item created successfully",
    foodItem = new
    {
        foodItem.Id,
        foodItem.RestaurantId,
        foodItem.CategoryId,
        foodItem.Name,
        foodItem.Description,
        foodItem.Price,
        foodItem.ImageUrl,
        foodItem.IsAvailable,
        foodItem.IsVegetarian,
        foodItem.CreatedAt
    }
});
    }
    // Get My Restaurant Food Items
[HttpGet("my-food-items")]
public async Task<IActionResult> GetMyFoodItems(Guid? categoryId)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
        return NotFound("Restaurant not found");
var query = _context.FoodItems
    .Where(f => f.RestaurantId == restaurant.Id);

    if (categoryId.HasValue)
    {
        query = query.Where(f => f.CategoryId == categoryId.Value);
    }

    var foodItems = await query
        .Select(f => new
        {
            f.Id,
            f.Name,
            f.Description,
            f.Price,
            f.ImageUrl,
            f.IsVegetarian,
            f.IsAvailable,
            f.CategoryId,
            CategoryName = f.Category.Name
        })
        .ToListAsync();

    return Ok(foodItems);
}
// Get Restaurant Menu (Customer)
[AllowAnonymous]
[HttpGet("restaurant-menu/{restaurantId:guid}")]
public async Task<IActionResult> GetRestaurantMenu(Guid restaurantId)
{
    // Check restaurant
    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r =>
            r.Id == restaurantId &&
            r.IsApproved);

    if (restaurant == null)
    {
        return NotFound(new
        {
            message = "Restaurant not found"
        });
    }

    // Get food items
    var foodItems = await _context.FoodItems
        .Where(f => f.RestaurantId == restaurantId)
        .Select(f => new
        {
            f.Id,
            f.Name,
            f.Description,
            f.Price,
            f.ImageUrl,
            f.IsVegetarian,
            f.IsAvailable,
            f.CategoryId,
            CategoryName = f.Category.Name
        })
        .OrderBy(f => f.CategoryName)
        .ThenBy(f => f.Name)
        .ToListAsync();

    return Ok(new
    {
        RestaurantId = restaurant.Id,
        RestaurantName = restaurant.Name,
        IsOpen = restaurant.IsOpen,
        AcceptingOrders = restaurant.AcceptingOrders,
        TotalItems = foodItems.Count,
        FoodItems = foodItems
    });
}

// Update Food Item
[HttpPut("update/{id:guid}")]
public async Task<IActionResult> UpdateFoodItem(
    Guid id,
    UpdateFoodItemDto dto)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
        return NotFound("Restaurant not found");

    var foodItem = await _context.FoodItems
        .FirstOrDefaultAsync(f =>
            f.Id == id && f.RestaurantId == restaurant.Id);

    if (foodItem == null)
        return NotFound("Food item not found");

    if (dto.Price <= 0)
        return BadRequest("Price must be greater than zero");

    var category = await _context.FoodCategories
        .FirstOrDefaultAsync(c =>
            c.Id == dto.CategoryId &&
            c.RestaurantId == restaurant.Id &&
            c.IsActive);

    if (category == null)
        return BadRequest("Invalid or inactive category");

    foodItem.CategoryId = dto.CategoryId;
    foodItem.Name = dto.Name;
    foodItem.Description = dto.Description;
    foodItem.Price = dto.Price;
    foodItem.ImageUrl = dto.ImageUrl;
    foodItem.IsVegetarian = dto.IsVegetarian;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Food item updated successfully",
        foodItem
    });
}
[HttpDelete("delete/{id:guid}")]
public async Task<IActionResult> DeleteFoodItem(Guid id)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
        return NotFound("Restaurant not found");

    var foodItem = await _context.FoodItems
        .FirstOrDefaultAsync(f =>
            f.Id == id && f.RestaurantId == restaurant.Id);

    if (foodItem == null)
        return NotFound("Food item not found");

    _context.FoodItems.Remove(foodItem);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Food item permanently deleted"
    });
}

// Toggle Food Availability
[HttpPatch("toggle-availability/{id:guid}")]
public async Task<IActionResult> ToggleAvailability(Guid id)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
        return NotFound("Restaurant not found");

    var foodItem = await _context.FoodItems
        .FirstOrDefaultAsync(f =>
            f.Id == id && f.RestaurantId == restaurant.Id);

    if (foodItem == null)
        return NotFound("Food item not found");

    foodItem.IsAvailable = !foodItem.IsAvailable;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Food availability updated successfully",
        foodItemId = foodItem.Id,
        isAvailable = foodItem.IsAvailable
    });
}

// Get All Available Food Items (Public Home Page)
[AllowAnonymous]
[HttpGet("available-foods")]
public async Task<IActionResult> GetAvailableFoods()
{
    var foodItems = await _context.FoodItems
        .Where(f =>
            f.IsAvailable &&
            f.Restaurant.IsApproved
        )
        .Select(f => new
        {
            f.Id,
            f.Name,
            f.Description,
            f.Price,
            f.ImageUrl,
            f.IsVegetarian,
            f.CategoryId,
            CategoryName = f.Category.Name,
            RestaurantId = f.RestaurantId,
            RestaurantName = f.Restaurant.Name,
            IsOpen = f.Restaurant.IsOpen,
            AcceptingOrders = f.Restaurant.AcceptingOrders
        })
        .OrderBy(f => f.Name)
        .ToListAsync();

    return Ok(new
    {
        TotalItems = foodItems.Count,
        FoodItems = foodItems
    });
}
}