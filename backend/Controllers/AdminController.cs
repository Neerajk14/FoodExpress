using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.data;
using backend.Model;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminController(AppDbContext context)
    {
        _context = context;
    }

    // Get all pending restaurants
    [HttpGet("pending-restaurants")]
    public async Task<IActionResult> GetPendingRestaurants()
    {
        var restaurants = await _context.Restaurants
            .Where(r => !r.IsApproved)
            .Select(r => new
            {
                r.Id,
                r.Name,
                r.Description,
                r.Phone,
                r.Address,
                r.City,
                r.State,
                r.Pincode,
                OwnerName = r.Owner.Name,
                OwnerEmail = r.Owner.Email
            })
            .ToListAsync();

        return Ok(restaurants);
    }

    // Approve restaurant
    [HttpPatch("approve-restaurant/{id:guid}")]
    public async Task<IActionResult> ApproveRestaurant(Guid id)
    {
        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r => r.Id == id);

        if (restaurant == null)
        {
            return NotFound(new
            {
                message = "Restaurant not found"
            });
        }

        restaurant.IsApproved = true;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Restaurant approved successfully"
        });
    }

    // Get all pending delivery partners
    [HttpGet("pending-delivery-partners")]
    public async Task<IActionResult> GetPendingDeliveryPartners()
    {
        var partners = await _context.DeliveryPartners
            .Where(d => !d.IsVerified)
            .Select(d => new
            {
                d.Id,
                d.VehicleType,
                d.VehicleNumber,
                Name = d.User.Name,
                Email = d.User.Email,
                Phone = d.User.Phone
            })
            .ToListAsync();

        return Ok(partners);
    }

    // Verify delivery partner
    [HttpPatch("verify-delivery-partner/{id:guid}")]
    public async Task<IActionResult> VerifyDeliveryPartner(Guid id)
    {
        var partner = await _context.DeliveryPartners
            .FirstOrDefaultAsync(d => d.Id == id);

        if (partner == null)
        {
            return NotFound(new
            {
                message = "Delivery partner not found"
            });
        }

        partner.IsVerified = true;

        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Delivery partner verified successfully"
        });
    }
}