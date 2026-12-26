using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.data;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer")]
public class CustomerController : ControllerBase
{
    private readonly AppDbContext _context;

    public CustomerController(AppDbContext context)
    {
        _context = context;
    }

    // Get Available Restaurants
    [HttpGet("restaurants")]
    public async Task<IActionResult> GetRestaurants()
    {
        var restaurants = await _context.Restaurants
            .Where(r =>
                r.IsApproved &&
                r.IsOpen &&
                r.AcceptingOrders)
            .Select(r => new
            {
                r.Id,
                r.Name,
                r.Description,
                r.ImageUrl,
                r.Address,
                r.City,
                r.State,
                r.Latitude,
                r.Longitude
            })
            .ToListAsync();

        return Ok(restaurants);
    }

    // Get Restaurant Menu
[HttpGet("restaurants/{restaurantId:guid}/menu")]
public async Task<IActionResult> GetRestaurantMenu(Guid restaurantId)
{
    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r =>
            r.Id == restaurantId &&
            r.IsApproved &&
            r.IsOpen &&
            r.AcceptingOrders);

    if (restaurant == null)
        return NotFound("Restaurant not found or not accepting orders");

    var menu = await _context.FoodCategories
        .Where(c =>
            c.RestaurantId == restaurantId &&
            c.IsActive)
        .Select(c => new
        {
            c.Id,
            c.Name,
            c.Description,

            FoodItems = c.FoodItems
                .Where(f => f.IsAvailable)
                .Select(f => new
                {
                    f.Id,
                    f.Name,
                    f.Description,
                    f.Price,
                    f.ImageUrl,
                    f.IsVegetarian,
                    f.IsAvailable
                })
                .ToList()
        })
        .ToListAsync();

    return Ok(new
    {
        restaurant.Id,
        restaurant.Name,
        restaurant.ImageUrl,
        Menu = menu
    });
}
// Search Food Items
[HttpGet("search-food")]
public async Task<IActionResult> SearchFood(
    string name,
    int page = 1,
    int pageSize = 10)
{
    if (string.IsNullOrWhiteSpace(name))
        return BadRequest("Search name is required");

    if (page < 1 || pageSize < 1 || pageSize > 50)
        return BadRequest("Invalid pagination values");

    var searchName = name.Trim();

    var query = _context.FoodItems
        .Where(f =>
            f.IsAvailable &&
            f.Category.IsActive &&
            f.Restaurant.IsApproved &&
            f.Restaurant.IsOpen &&
            f.Restaurant.AcceptingOrders &&
            EF.Functions.ILike(f.Name, $"%{searchName}%"));

    var totalItems = await query.CountAsync();

    var foodItems = await query
        .OrderBy(f => f.Name)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .Select(f => new
        {
            f.Id,
            f.Name,
            f.Description,
            f.Price,
            f.ImageUrl,
            f.IsVegetarian,

            CategoryName = f.Category.Name,

            RestaurantId = f.Restaurant.Id,
            RestaurantName = f.Restaurant.Name,
            RestaurantImage = f.Restaurant.ImageUrl,
            RestaurantCity = f.Restaurant.City
        })
        .ToListAsync();

    return Ok(new
    {
        search = searchName,
        page,
        pageSize,
        totalItems,
        totalPages = (int)Math.Ceiling((double)totalItems / pageSize),
        data = foodItems
    });
}
}