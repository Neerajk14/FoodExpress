using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.data;
using backend.Model;
using System.Security.Claims;
using backend.Enums;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "RestaurantOwner")]
public class RestaurantOrderController : ControllerBase
{
    private readonly AppDbContext _context;

    public RestaurantOrderController(AppDbContext context)
    {
        _context = context;
    }
    [HttpGet("incoming-orders")]
    public async Task<IActionResult> GetIncomingOrders(int page = 1,
    int pageSize = 10)
    {
        if (page < 1)
            return BadRequest("Page must be greater than 0");

        if (pageSize < 1 || pageSize > 50)
            return BadRequest("Page size must be between 1 and 50");
        // Get logged-in owner ID
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid ownerId))
            return Unauthorized("Invalid owner ID");

        // Find owner's restaurant
        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId == ownerId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var totalOrders = await _context.Orders
            .CountAsync(o => o.RestaurantId == restaurant.Id);
        // Get restaurant orders
        var orders = await _context.Orders
            .Where(o => o.RestaurantId == restaurant.Id)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                o.Id,
                o.CustomerId,
                o.DeliveryAddressId,
                o.SubTotal,
                o.DeliveryFee,
                o.Tax,
                o.TotalAmount,
                o.Status,
                o.CreatedAt,

                Items = o.OrderItems.Select(i => new
                {
                    i.FoodName,
                    i.Price,
                    i.Quantity,
                    i.TotalPrice
                })
            }).Skip((page - 1) * pageSize)
    .Take(pageSize)
            .ToListAsync();

            var totalPages = (int)Math.Ceiling(
    (double)totalOrders / pageSize
);

       return Ok(new
{
    CurrentPage = page,
    PageSize = pageSize,
    TotalOrders = totalOrders,
    TotalPages = totalPages,
    HasPreviousPage = page > 1,
    HasNextPage = page < totalPages,
    Orders = orders
});
    }

    [HttpPatch("accept-order/{id:guid}")]
public async Task<IActionResult> AcceptOrder(Guid id)
{
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid ownerId))
        return Unauthorized("Invalid owner ID");

    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId == ownerId);

    if (restaurant == null)
        return NotFound("Restaurant not found");

    var order = await _context.Orders
        .FirstOrDefaultAsync(o =>
            o.Id == id &&
            o.RestaurantId == restaurant.Id);

    if (order == null)
        return NotFound("Order not found");

    if (order.Status != OrderStatus.Pending)
        return BadRequest("Only pending orders can be accepted");

    // Accept order
    order.Status = OrderStatus.Accepted;

    // Create delivery request
    var existingRequest = await _context.DeliveryRequests
        .AnyAsync(d => d.OrderId == order.Id);

    if (!existingRequest)
    {
        var deliveryRequest = new DeliveryRequest
        {
            OrderId = order.Id,
            Status = DeliveryRequestStatus.Pending,
            ExpiresAt = DateTime.UtcNow.AddYears(10)
        };

        _context.DeliveryRequests.Add(deliveryRequest);
    }

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Order accepted and delivery request created successfully",
        OrderId = order.Id,
        OrderStatus = order.Status
    });
}
    [HttpPatch("reject-order/{id:guid}")]
    public async Task<IActionResult> RejectOrder(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid ownerId))
            return Unauthorized("Invalid owner ID");

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId == ownerId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var order = await _context.Orders
            .FirstOrDefaultAsync(o =>
                o.Id == id &&
                o.RestaurantId == restaurant.Id);

        if (order == null)
            return NotFound("Order not found");

        if (order.Status != OrderStatus.Pending)
            return BadRequest("Only pending orders can be rejected");

        order.Status = OrderStatus.Rejected;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "Order rejected successfully",
            OrderId = order.Id,
            OrderStatus = order.Status
        });
    }
    [HttpPatch("update-status/{id:guid}")]
    public async Task<IActionResult> UpdateOrderStatus(
        Guid id,
        OrderStatus status)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid ownerId))
            return Unauthorized("Invalid owner ID");

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId == ownerId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var order = await _context.Orders
            .FirstOrDefaultAsync(o =>
                o.Id == id &&
                o.RestaurantId == restaurant.Id);

        if (order == null)
            return NotFound("Order not found");

        if (order.Status != OrderStatus.Accepted &&
            order.Status != OrderStatus.Preparing)
            return BadRequest("Order status cannot be updated");

        if (order.Status == OrderStatus.Accepted &&
            status != OrderStatus.Preparing)
            return BadRequest("Accepted order can only move to Preparing");

        if (order.Status == OrderStatus.Preparing &&
            status != OrderStatus.ReadyForPickup)
            return BadRequest("Preparing order can only move to ReadyForPickup");

        order.Status = status;
     
        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "Order status updated successfully",
            OrderId = order.Id,
            OrderStatus = order.Status
        });
    }
    [HttpGet("order-details/{id:guid}")]
    public async Task<IActionResult> GetOrderDetails(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid ownerId))
            return Unauthorized("Invalid owner ID");

        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.OwnerId == ownerId);

        if (restaurant == null)
            return NotFound("Restaurant not found");

        var order = await _context.Orders
            .Where(o =>
                o.Id == id &&
                o.RestaurantId == restaurant.Id)
            .Select(o => new
            {
                o.Id,
                Customer = new
                {
                    o.Customer.Id,
                    o.Customer.Name,
                    o.Customer.Phone
                },
                 DeliveryPartner = o.DeliveryPartner == null
        ? null
        : new
        {
            Id = o.DeliveryPartner.Id,
            Name = o.DeliveryPartner.User.Name,
            Phone = o.DeliveryPartner.User.Phone,
            VehicleType = o.DeliveryPartner.VehicleType,
            VehicleNumber = o.DeliveryPartner.VehicleNumber
        },

                // Delivery address
                DeliveryAddress = new
                {
                    o.DeliveryAddress.AddressLine,
                    o.DeliveryAddress.City,
                    o.DeliveryAddress.State,
                    o.DeliveryAddress.Pincode,
                    o.DeliveryAddress.Latitude,
                    o.DeliveryAddress.Longitude
                },
                o.CustomerId,
                o.DeliveryAddressId,
                o.SubTotal,
                o.DeliveryFee,
                o.Tax,
                o.TotalAmount,
                o.Status,
                o.CreatedAt,

                Items = o.OrderItems.Select(i => new
                {
                    i.FoodItemId,
                    i.FoodName,
                    i.Price,
                    i.Quantity,
                    i.TotalPrice
                })
            })
            .FirstOrDefaultAsync();

        if (order == null)
            return NotFound("Order not found");

        return Ok(order);
    }
    
[HttpGet("filter-orders")]
public async Task<IActionResult> FilterOrders(
    OrderStatus? status,
    int page = 1,
    int pageSize = 10)
{
    // 1. Validate pagination
    if (page < 1 || pageSize < 1 || pageSize > 50)
        return BadRequest("Invalid pagination values");

    // 2. Get logged-in restaurant owner
    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

    if (!Guid.TryParse(userId, out Guid ownerId))
        return Unauthorized("Invalid owner ID");

    // 3. Find restaurant
    var restaurant = await _context.Restaurants
        .FirstOrDefaultAsync(r => r.OwnerId == ownerId);

    if (restaurant == null)
        return NotFound("Restaurant not found");

    // 4. Validate status
    if (status.HasValue &&
        !Enum.IsDefined(typeof(OrderStatus), status.Value))
    {
        return BadRequest("Invalid order status");
    }

    // 5. Build query
    var query = _context.Orders
        .Where(o => o.RestaurantId == restaurant.Id);

    if (status.HasValue)
        query = query.Where(o => o.Status == status.Value);

    // 6. Get total count
    var totalOrders = await query.CountAsync();

    // 7. Fetch paginated orders
    var orders = await query
        .OrderByDescending(o => o.CreatedAt)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .Select(o => new
        {
            o.Id,
            o.CustomerId,
            o.TotalAmount,
            o.Status,
            o.CreatedAt,

            Items = o.OrderItems.Select(i => new
            {
                i.FoodName,
                i.Quantity,
                i.Price,
                i.TotalPrice
            })
        })
        .ToListAsync();

    // 8. Return response
    return Ok(new
    {
        TotalOrders = totalOrders,
        Page = page,
        PageSize = pageSize,
        TotalPages = (int)Math.Ceiling(
            totalOrders / (double)pageSize),
        Orders = orders
    });
}

}