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
public class RestaurantController : ControllerBase
{
    private readonly AppDbContext _context;

    public RestaurantController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("my-restaurant")]
    public async Task<IActionResult> GetMyRestaurant()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var restaurant = await _context.Restaurants
            .Where(r => r.OwnerId.ToString() == userId)
            .Select(r => new
            {
                r.Id,
                r.Name,
                r.Description,
                r.Phone,
                r.ImageUrl,
                r.Address,
                r.City,
                r.State,
                r.Pincode,
                r.IsOpen,
                r.AcceptingOrders,
                r.IsApproved
            })
            .FirstOrDefaultAsync();

        if (restaurant == null)
        {
            return NotFound(new
            {
                message = "Restaurant not found"
            });
        }

        return Ok(restaurant);
    }

  [HttpPut("update")]
public async Task<IActionResult> UpdateRestaurant(
    UpdateRestaurantDto dto)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
    {
        return NotFound(new
        {
            message = "Restaurant not found"
        });
    }

    restaurant.Name = dto.Name;
    restaurant.Description = dto.Description;
    restaurant.Phone = dto.Phone;
    restaurant.ImageUrl = dto.ImageUrl;
    restaurant.Address = dto.Address;
    restaurant.City = dto.City;
    restaurant.State = dto.State;
    restaurant.Pincode = dto.Pincode;
    restaurant.Latitude = dto.Latitude;
    restaurant.Longitude = dto.Longitude;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Restaurant updated successfully"
    });
}  

[HttpPatch("toggle-open")]
public async Task<IActionResult> ToggleRestaurantOpen()
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
    {
        return NotFound(new { message = "Restaurant not found" });
    }

    if (!restaurant.IsApproved)
    {
        return BadRequest(new
        {
            message = "Restaurant is not approved by admin"
        });
    }

    restaurant.IsOpen = !restaurant.IsOpen;

    // Closed restaurant cannot accept orders
    if (!restaurant.IsOpen)
    {
        restaurant.AcceptingOrders = false;
    }

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = restaurant.IsOpen
            ? "Restaurant opened successfully"
            : "Restaurant closed successfully",
        restaurant.IsOpen,
        restaurant.AcceptingOrders
    });
}

[HttpPatch("toggle-orders")]
public async Task<IActionResult> ToggleAcceptingOrders()
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

    if (restaurant == null)
    {
        return NotFound(new { message = "Restaurant not found" });
    }

    if (!restaurant.IsApproved)
    {
        return BadRequest(new
        {
            message = "Restaurant is not approved by admin"
        });
    }

    if (!restaurant.IsOpen)
    {
        return BadRequest(new
        {
            message = "Open your restaurant first"
        });
    }

    restaurant.AcceptingOrders = !restaurant.AcceptingOrders;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = restaurant.AcceptingOrders
            ? "Now accepting orders"
            : "Stopped accepting orders",
        restaurant.AcceptingOrders
    });
}
// Search Restaurants
 [AllowAnonymous]
[HttpGet("search-restaurants")]
public async Task<IActionResult> SearchRestaurants(
    string? name = null,
    int page = 1,
    int pageSize = 10)
{
    if (page < 1 || pageSize < 1 || pageSize > 50)
        return BadRequest("Invalid pagination values");

    // All approved restaurants
    var query = _context.Restaurants
        .Where(r => r.IsApproved);

    // Apply search only when name is provided
    if (!string.IsNullOrWhiteSpace(name))
    {
        var searchName = name.Trim();

        query = query.Where(r =>
            EF.Functions.ILike(r.Name, $"%{searchName}%") ||
            EF.Functions.ILike(r.City, $"%{searchName}%"));
    }

    var totalRestaurants = await query.CountAsync();

    var restaurants = await query
        .OrderBy(r => r.Name)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .Select(r => new
        {
            r.Id,
            r.Name,
            r.Description,
            r.ImageUrl,
            r.Address,
            r.City,
            r.State,
            r.IsOpen,
            r.AcceptingOrders
        })
        .ToListAsync();

    return Ok(new
    {
        TotalRestaurants = totalRestaurants,
        Page = page,
        PageSize = pageSize,
        TotalPages = (int)Math.Ceiling(
            totalRestaurants / (double)pageSize),
        Restaurants = restaurants
    });
}
[AllowAnonymous]
[HttpGet("details/{id:guid}")]
public async Task<IActionResult> GetRestaurantDetails(Guid id)
{
    var restaurant = await _context.Restaurants
        .Where(r => r.Id == id && r.IsApproved)
        .Select(r => new
        {
            r.Id,
            r.Name,
            r.Description,
            r.Phone,
            r.ImageUrl,
            r.Address,
            r.City,
            r.State,
            r.Pincode,
            r.IsOpen,
            r.AcceptingOrders
        })
        .FirstOrDefaultAsync();

    if (restaurant == null)
    {
        return NotFound(new
        {
            message = "Restaurant not found"
        });
    }

    return Ok(restaurant);
}
}