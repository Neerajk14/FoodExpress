using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.data;
using backend.Model;
using backend.Enums;
using backend.DTOs;
using System.Security.Claims;
using backend.Hubs;
using Microsoft.AspNetCore.SignalR;
namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "DeliveryPartner")]
public class DeliveryPartnerController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IHubContext<OrderHub> _hubContext;
    public DeliveryPartnerController(AppDbContext context, IHubContext<OrderHub> hubContext)
    {
        _context = context;
        _hubContext = hubContext;
    }
    [HttpPatch("toggle-online")]
    public async Task<IActionResult> ToggleOnline()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid deliveryPartnerUserId))
            return Unauthorized("Invalid delivery partner ID");

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.UserId == deliveryPartnerUserId);

        if (partner == null)
            return NotFound("Delivery partner not found");

        if (!partner.IsVerified)
            return BadRequest("Your account is not verified yet");

        partner.IsOnline = !partner.IsOnline;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = partner.IsOnline
                ? "You are now online"
                : "You are now offline",

            IsOnline = partner.IsOnline
        });
    }
    [HttpGet("my-status")]
    public async Task<IActionResult> GetMyStatus()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid deliveryPartnerUserId))
            return Unauthorized();

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.UserId == deliveryPartnerUserId);

        if (partner == null)
            return NotFound("Delivery partner not found");

        return Ok(new
        {
            IsOnline = partner.IsOnline,
            IsVerified = partner.IsVerified
        });
    }

    [HttpPatch("update-location")]
    public async Task<IActionResult> UpdateLocation(UpdateLocationDto dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid deliveryPartnerUserId))
            return Unauthorized("Invalid delivery partner ID");

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.UserId == deliveryPartnerUserId);

        if (partner == null)
            return NotFound("Delivery partner not found");

        if (!partner.IsVerified)
            return BadRequest("Your account is not verified");

        // 1. Update partner location
        partner.Latitude = dto.Latitude;
        partner.Longitude = dto.Longitude;
        partner.LastLocationUpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        // 2. Find active delivery orders
        var activeOrders = await _context.DeliveryRequests
            .Where(r =>
                r.PartnerId == partner.Id &&
                r.Status == DeliveryRequestStatus.Accepted &&
                 r.Order.Status == OrderStatus.OutForDelivery)
            .Select(r => r.OrderId)
            .ToListAsync();

        // 3. Send location to respective order groups
        foreach (var orderId in activeOrders)
        {
            await _hubContext.Clients
                .Group($"order-{orderId}")
                .SendAsync("ReceiveLocationUpdate", new
                {
                    OrderId = orderId,
                    Latitude = partner.Latitude,
                    Longitude = partner.Longitude,
                    UpdatedAt = partner.LastLocationUpdatedAt
                });
        }

        // 4. Response
        return Ok(new
        {
            Message = "Location updated successfully",
            partner.Latitude,
            partner.Longitude,
            partner.LastLocationUpdatedAt
        });
    }
    [HttpGet("available-requests")]
    public async Task<IActionResult> GetAvailableRequests()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid deliveryPartnerUserId))
            return Unauthorized("Invalid delivery partner ID");

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.UserId == deliveryPartnerUserId);

        if (partner == null)
            return NotFound("Delivery partner not found");

        if (!partner.IsVerified)
            return BadRequest("Your account is not verified");

        if (!partner.IsOnline)
            return BadRequest("You must be online to view delivery requests");

        var requests = await _context.DeliveryRequests
            .Where(d =>
                d.Status == DeliveryRequestStatus.Pending &&
                d.PartnerId == null &&
                d.ExpiresAt > DateTime.UtcNow)
            .OrderBy(d => d.CreatedAt)
            .Select(d => new
{
    d.Id,
    d.OrderId,
    d.Status,
    d.CreatedAt,
    d.ExpiresAt,

    // Restaurant Pickup Details
    RestaurantName = d.Order.Restaurant.Name,
    PickupAddress = d.Order.Restaurant.Address,
    PickupCity = d.Order.Restaurant.City,
    PickupState = d.Order.Restaurant.State,
    PickupPincode = d.Order.Restaurant.Pincode,

    // Customer Delivery Details
    DeliveryAddress = d.Order.DeliveryAddress.AddressLine,
    Landmark = d.Order.DeliveryAddress.Landmark,
    DeliveryCity = d.Order.DeliveryAddress.City,
    DeliveryState = d.Order.DeliveryAddress.State,
    DeliveryPincode = d.Order.DeliveryAddress.Pincode
})
            .ToListAsync();

        return Ok(requests);
    }


    [HttpPatch("accept-request/{id:guid}")]
    public async Task<IActionResult> AcceptRequest(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid deliveryPartnerUserId))
            return Unauthorized("Invalid delivery partner ID");

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.UserId == deliveryPartnerUserId);

        if (partner == null)
            return NotFound("Delivery partner not found");

        if (!partner.IsVerified)
            return BadRequest("Your account is not verified");

        if (!partner.IsOnline)
            return BadRequest("You must be online to accept requests");

        var currentTime = DateTime.UtcNow;

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        // Step 1: Atomically accept delivery request
        var updatedRows = await _context.DeliveryRequests
            .Where(d =>
                d.Id == id &&
                d.Status == DeliveryRequestStatus.Pending &&
                d.PartnerId == null &&
                d.ExpiresAt > currentTime
            )
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(d => d.PartnerId, partner.Id)
                .SetProperty(d => d.Status, DeliveryRequestStatus.Accepted)
                .SetProperty(d => d.RespondedAt, currentTime)
            );

        if (updatedRows == 0)
        {
            await transaction.RollbackAsync();
            return Conflict("Delivery request is no longer available");
        }

        // Step 2: Get the accepted request's OrderId
        var orderId = await _context.DeliveryRequests
            .Where(d => d.Id == id)
            .Select(d => d.OrderId)
            .FirstAsync();

        // Step 3: Assign partner to Order
        var orderUpdatedRows = await _context.Orders
            .Where(o =>
                o.Id == orderId &&
                o.DeliveryPartnerId == null
            )
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(o => o.DeliveryPartnerId, partner.Id)
            );

        if (orderUpdatedRows == 0)
        {
            await transaction.RollbackAsync();
            return Conflict("Order is already assigned to another delivery partner");
        }

        // Step 4: Commit both updates
        await transaction.CommitAsync();

        return Ok(new
        {
            Message = "Delivery request accepted successfully",
            RequestId = id,
            OrderId = orderId,
            PartnerId = partner.Id,
            RequestStatus = DeliveryRequestStatus.Accepted
        });
    }


    [HttpPatch("update-order-status/{orderId:guid}")]
    public async Task<IActionResult> UpdateOrderStatus(
        Guid orderId,
        UpdateDeliveryStatusDto dto)
    {
        var userId = User.FindFirst(
            System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(userId, out var parsedUserId))
            return Unauthorized();

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(p => p.UserId == parsedUserId);

        if (partner == null)
            return NotFound(new { message = "Delivery partner not found" });

        var request = await _context.DeliveryRequests
            .Include(r => r.Order)
            .FirstOrDefaultAsync(r =>
                r.OrderId == orderId &&
                r.PartnerId == partner.Id &&
                r.Status == DeliveryRequestStatus.Accepted
            );

        if (request == null)
            return NotFound(new
            {
                message = "Accepted delivery request not found"
            });

        bool isValidTransition =
            (request.Order.Status == OrderStatus.ReadyForPickup &&
             dto.Status == OrderStatus.PickedUp)
            ||
            (request.Order.Status == OrderStatus.PickedUp &&
             dto.Status == OrderStatus.OutForDelivery)
            ||
            (request.Order.Status == OrderStatus.OutForDelivery &&
             dto.Status == OrderStatus.Delivered);

        if (!isValidTransition)
            return BadRequest(new
            {
                message = "Invalid order status transition"
            });

        request.Order.Status = dto.Status;

        if (dto.Status == OrderStatus.Delivered)
        {
            request.Order.DeliveredAt = DateTime.UtcNow;

            // Mark delivery request as completed
            request.Status = DeliveryRequestStatus.Completed;

            // Update COD payment only
            var payment = await _context.Payments
                .FirstOrDefaultAsync(p => p.OrderId == orderId);

            if (payment != null &&
                payment.PaymentMethod == PaymentMethod.CashOnDelivery)
            {
                payment.Status = PaymentStatus.Successful;
                payment.PaidAt = DateTime.UtcNow;
            }
        }

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Order status updated successfully",
            orderId = request.OrderId,
            status = request.Order.Status
        });
    }
    [HttpGet("delivery-history")]
    public async Task<IActionResult> GetDeliveryHistory()
    {
        // 1. Get logged-in user
        var userId = User.FindFirst(
            System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

        if (!Guid.TryParse(userId, out var parsedUserId))
            return Unauthorized();

        // 2. Find delivery partner
        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(p => p.UserId == parsedUserId);

        if (partner == null)
            return NotFound(new
            {
                message = "Delivery partner not found"
            });

        // 3. Get completed delivery requests
        var history = await _context.DeliveryRequests
            .Include(r => r.Order)
            .Where(r =>
                r.PartnerId == partner.Id &&
                r.Order.Status == OrderStatus.Delivered
            )
            .OrderByDescending(r => r.RespondedAt)
            .Select(r => new
            {
                DeliveryRequestId = r.Id,
                OrderId = r.OrderId,
                OrderStatus = r.Order.Status,
                DeliveredAt = r.Order.DeliveredAt,
                RestaurantName = r.Order.Restaurant.Name,
                DeliveryAddress = r.Order.DeliveryAddress.AddressLine,
                City = r.Order.DeliveryAddress.City,
            })
            .ToListAsync();

        return Ok(new
        {
            message = "Delivery history fetched successfully",
            totalDeliveries = history.Count,
            deliveries = history
        });
    }
    [HttpGet("my-active-deliveries")]
    public async Task<IActionResult> GetMyActiveDeliveries()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid deliveryPartnerUserId))
            return Unauthorized();

        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.UserId == deliveryPartnerUserId);

        if (partner == null)
            return NotFound("Delivery partner not found");

        var deliveries = await _context.DeliveryRequests
            .Where(d =>
                d.PartnerId == partner.Id &&
                d.Status == DeliveryRequestStatus.Accepted)
            .Select(d => new
            {
                RequestId = d.Id,
                OrderId = d.OrderId,
                OrderStatus = d.Order.Status,
                CreatedAt = d.CreatedAt,

                RestaurantName = d.Order.Restaurant.Name,
                PickupAddress = d.Order.Restaurant.Address,
PickupCity = d.Order.Restaurant.City,
PickupState = d.Order.Restaurant.State,
PickupPincode = d.Order.Restaurant.Pincode,
                DeliveryAddress = d.Order.DeliveryAddress.AddressLine,
                Landmark = d.Order.DeliveryAddress.Landmark,
                City = d.Order.DeliveryAddress.City,
                State = d.Order.DeliveryAddress.State,
                Pincode = d.Order.DeliveryAddress.Pincode
            })
            .ToListAsync();

        return Ok(deliveries);
    }
}