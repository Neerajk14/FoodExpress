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
public class AddressController : ControllerBase
{
    private readonly AppDbContext _context;

    public AddressController(AppDbContext context)
    {
        _context = context;
    }

    // Add Address
    
[HttpPost("add")]
public async Task<IActionResult> AddAddress(CreateAddressDto dto)
{
    // 1. Get logged-in customer ID
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    if (!Guid.TryParse(userId, out var parsedUserId))
        return Unauthorized();

    // 2. Check existing addresses
    var existingAddresses = await _context.Addresses
        .Where(a => a.UserId == parsedUserId)
        .ToListAsync();

    // 3. First address should automatically be default
    bool isDefault = dto.IsDefault || !existingAddresses.Any();

    // 4. If new address is default, reset previous default
    if (isDefault)
    {
        foreach (var address in existingAddresses)
        {
            address.IsDefault = false;
        }
    }

    // 5. Create new address
    var newAddress = new Address
    {
        UserId = parsedUserId,
        AddressLine = dto.AddressLine,
        Landmark = dto.Landmark ?? string.Empty,
        City = dto.City,
        State = dto.State,
        Pincode = dto.Pincode,
        AddressType = dto.AddressType,
        Latitude = dto.Latitude,
        Longitude = dto.Longitude,
        IsDefault = isDefault
    };

    // 6. Save address
    _context.Addresses.Add(newAddress);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Address added successfully",
        Address = newAddress
    });
}


    // Get My Addresses
[HttpGet("my-addresses")]
public async Task<IActionResult> GetMyAddresses()
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    if (!Guid.TryParse(userId, out var parsedUserId))
        return Unauthorized();

    var addresses = await _context.Addresses
        .Where(a => a.UserId == parsedUserId)
        .OrderByDescending(a => a.IsDefault)
        .Select(a => new
        {
            a.Id,
            a.AddressLine,
            a.City,
            a.State,
            a.Landmark,
            a.Pincode,
            a.AddressType,
            a.Latitude,
            a.Longitude,
            a.IsDefault
        })
        .ToListAsync();

    return Ok(addresses);
}

// Update Address
[HttpPut("update/{id:guid}")]
public async Task<IActionResult> UpdateAddress(
    Guid id,
    UpdateAddressDto dto)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    if (!Guid.TryParse(userId, out var parsedUserId))
        return Unauthorized();

    var address = await _context.Addresses
        .FirstOrDefaultAsync(a =>
            a.Id == id && a.UserId == parsedUserId);

    if (address == null)
        return NotFound("Address not found");

    address.AddressLine = dto.AddressLine;
    address.Landmark = dto.Landmark ?? string.Empty;
    address.City = dto.City;
    address.State = dto.State;
    address.Pincode = dto.Pincode;
    address.AddressType = dto.AddressType;
    address.Latitude = dto.Latitude;
    address.Longitude = dto.Longitude;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Address updated successfully",
        address
    });
}

// Delete Address

[HttpDelete("delete/{id:guid}")]
public async Task<IActionResult> DeleteAddress(Guid id)
{
    // 1. Get logged-in customer ID
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    if (!Guid.TryParse(userId, out var parsedUserId))
        return Unauthorized();

    // 2. Find customer's address
    var address = await _context.Addresses
        .FirstOrDefaultAsync(a =>
            a.Id == id &&
            a.UserId == parsedUserId);

    if (address == null)
        return NotFound("Address not found");

    // 3. Check whether deleted address is default
    bool wasDefault = address.IsDefault;

    // 4. Delete address
    _context.Addresses.Remove(address);

    // 5. Assign another address as default if required
    if (wasDefault)
    {
        var nextAddress = await _context.Addresses
            .Where(a =>
                a.UserId == parsedUserId &&
                a.Id != id)
            .OrderBy(a => a.CreatedAt)
            .FirstOrDefaultAsync();

        if (nextAddress != null)
        {
            nextAddress.IsDefault = true;
        }
    }

    // 6. Save changes
    await _context.SaveChangesAsync();

    return Ok(new
    {
        Message = "Address deleted successfully"
    });
}

// Set Default Address
[HttpPatch("set-default/{id:guid}")]
public async Task<IActionResult> SetDefaultAddress(Guid id)
{
    var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

    if (!Guid.TryParse(userId, out var parsedUserId))
        return Unauthorized();

    var address = await _context.Addresses
        .FirstOrDefaultAsync(a =>
            a.Id == id && a.UserId == parsedUserId);

    if (address == null)
        return NotFound("Address not found");

    var userAddresses = await _context.Addresses
        .Where(a => a.UserId == parsedUserId)
        .ToListAsync();

    foreach (var item in userAddresses)
    {
        item.IsDefault = false;
    }

    address.IsDefault = true;

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Default address updated successfully",
        addressId = address.Id,
        isDefault = address.IsDefault
    });
}
}