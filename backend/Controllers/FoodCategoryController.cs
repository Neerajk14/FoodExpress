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
public class FoodCategoryController : ControllerBase
{
    private readonly AppDbContext _context;

    public FoodCategoryController(AppDbContext context)
    {
        _context = context;
    }

    // Create Category
    [HttpPost("create")]
    public async Task<IActionResult> CreateCategory(
     CreateFoodCategoryDto dto)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        if (!restaurant.IsApproved)
            return BadRequest("Restaurant is not approved");

        var categoryExists = await _context.FoodCategories
            .AnyAsync(c =>
                c.RestaurantId == restaurant.Id &&
                c.Name.ToLower() == dto.Name.Trim().ToLower());

        if (categoryExists)
            return BadRequest("Category already exists");

        var category = new FoodCategory
        {
            RestaurantId = restaurant.Id,
            Name = dto.Name.Trim(),
            Description = dto.Description
        };

        _context.FoodCategories.Add(category);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Category created successfully",
            category
        });
    }

    // Get My Restaurant Categories
    [HttpGet("my-categories")]
    public async Task<IActionResult> GetMyCategories()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var categories = await _context.FoodCategories
     .Where(c => c.RestaurantId == restaurant.Id && c.IsActive)
     .ToListAsync();

        return Ok(categories);
    }
    // Get All Active Categories (Public Home Page)
[AllowAnonymous]
[HttpGet("active-categories")]
public async Task<IActionResult> GetActiveCategories()
{
    var categories = await _context.FoodCategories
        .Where(c => c.IsActive)
        .Join(
            _context.Restaurants.Where(r => r.IsApproved),
            category => category.RestaurantId,
            restaurant => restaurant.Id,
            (category, restaurant) => new
            {
                category.Id,
                category.Name,
                category.Description,
                category.RestaurantId,
                RestaurantName = restaurant.Name
            }
        )
        .OrderBy(c => c.Name)
        .ToListAsync();

    return Ok(categories);
}
    [HttpPut("update/{id:guid}")]
    public async Task<IActionResult> UpdateCategory(
     Guid id,
     CreateFoodCategoryDto dto)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var category = await _context.FoodCategories
            .FirstOrDefaultAsync(c =>
                c.Id == id && c.RestaurantId == restaurant.Id);

        if (category == null)
            return NotFound("Category not found");

        var categoryExists = await _context.FoodCategories
            .AnyAsync(c =>
                c.RestaurantId == restaurant.Id &&
                c.Id != id &&
                c.Name.ToLower() == dto.Name.Trim().ToLower());

        if (categoryExists)
            return BadRequest("Category already exists");

        category.Name = dto.Name.Trim();
        category.Description = dto.Description;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Category updated successfully",
            category
        });
    }

    // Delete Category (Soft Delete)
    [HttpDelete("delete/{id:guid}")]
    public async Task<IActionResult> DeleteCategory(Guid id)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId.ToString() == userId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var category = await _context.FoodCategories
            .FirstOrDefaultAsync(c =>
                c.Id == id && c.RestaurantId == restaurant.Id);

        if (category == null)
            return NotFound("Category not found");

        if (!category.IsActive)
            return BadRequest("Category is already deleted");

        category.IsActive = false;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Category deleted successfully"
        });
    }
}
