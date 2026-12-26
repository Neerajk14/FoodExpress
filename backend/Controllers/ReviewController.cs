
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.data;
using backend.Model;
using backend.DTOs;
using backend.Enums;
using System.Security.Claims;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer")]
public class ReviewController : ControllerBase
{
    private readonly AppDbContext _context;

    public ReviewController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateReview(CreateReviewDto dto)
    {
        // 1. Get logged-in customer ID
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        // 2. Find customer's order
        var order = await _context.Orders
            .FirstOrDefaultAsync(o =>
                o.Id == dto.OrderId &&
                o.CustomerId == customerId
            );

        if (order == null)
            return NotFound("Order not found");

        // 3. Only delivered orders can be reviewed
        if (order.Status != OrderStatus.Delivered)
            return BadRequest("You can review only delivered orders");

        // 4. Check existing review
        var existingReview = await _context.Reviews
            .AnyAsync(r => r.OrderId == order.Id);

        if (existingReview)
            return BadRequest("You have already reviewed this order");

        // 5. Create review
        var review = new Review
        {
            OrderId = order.Id,
            CustomerId = customerId,
            RestaurantId = order.RestaurantId,
            Rating = dto.Rating,
            Comment = dto.Comment ?? string.Empty,
            CreatedAt = DateTime.UtcNow
        };

        // 6. Save review
        _context.Reviews.Add(review);

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "Review submitted successfully",
            ReviewId = review.Id,
            OrderId = review.OrderId,
            RestaurantId = review.RestaurantId,
            Rating = review.Rating,
            Comment = review.Comment,
            CreatedAt = review.CreatedAt
        });
    }

[AllowAnonymous]
[HttpGet("restaurant/{restaurantId:guid}")]
public async Task<IActionResult> GetRestaurantReviews(
    Guid restaurantId,
    int page = 1,
    int pageSize = 10)
{
    // 1. Validate pagination
    if (page < 1 || pageSize < 1 || pageSize > 50)
        return BadRequest("Invalid pagination values");

    // 2. Check restaurant
    var restaurantExists = await _context.Restaurants
        .AnyAsync(r =>
            r.Id == restaurantId &&
            r.IsApproved);

    if (!restaurantExists)
        return NotFound("Restaurant not found");

    // 3. Get restaurant reviews
    var query = _context.Reviews
        .Where(r => r.RestaurantId == restaurantId);

    // 4. Get total review count
    var totalReviews = await query.CountAsync();

    // 5. Calculate average rating
    var averageRating = totalReviews == 0
        ? 0
        : await query.AverageAsync(r => (double)r.Rating);

    // 6. Fetch paginated reviews
    var reviews = await query
        .OrderByDescending(r => r.CreatedAt)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .Select(r => new
        {
            r.Id,
            r.OrderId,
            CustomerName = r.Customer.Name,
            r.Rating,
            r.Comment,
            r.CreatedAt
        })
        .ToListAsync();

    // 7. Return response
    return Ok(new
    {
        RestaurantId = restaurantId,
        TotalReviews = totalReviews,
        AverageRating = Math.Round(averageRating, 1),
        Page = page,
        PageSize = pageSize,
        TotalPages = (int)Math.Ceiling(
            totalReviews / (double)pageSize),
        Reviews = reviews
    });
}
[HttpPut("update/{id:guid}")]
public async Task<IActionResult> UpdateReview(
    Guid id,
    UpdateReviewDto dto)
{
    // 1. Get logged-in customer ID
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    // 2. Find customer's own review
    var review = await _context.Reviews
        .FirstOrDefaultAsync(r =>
            r.Id == id &&
            r.CustomerId == customerId
        );

    if (review == null)
        return NotFound("Review not found");

    // 3. Update review
    review.Rating = dto.Rating;
    review.Comment = dto.Comment ?? string.Empty;

    // 4. Save changes
    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Review updated successfully",
        ReviewId = review.Id,
        Rating = review.Rating,
        Comment = review.Comment
    });
}

[HttpDelete("delete/{id:guid}")]
public async Task<IActionResult> DeleteReview(Guid id)
{
    // 1. Get logged-in customer ID
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid customerId))
        return Unauthorized("Invalid customer ID");

    // 2. Find customer's own review
    var review = await _context.Reviews
        .FirstOrDefaultAsync(r =>
            r.Id == id &&
            r.CustomerId == customerId
        );

    if (review == null)
        return NotFound("Review not found");

    // 3. Delete review
    _context.Reviews.Remove(review);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Review deleted successfully",
        ReviewId = id
    });
}

}
