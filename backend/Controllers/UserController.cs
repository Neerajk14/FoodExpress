using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.data;
namespace backend.Controllers;
using backend.Services;
using backend.DTOs;
using backend.Model;
using backend.Enums;
using Microsoft.AspNetCore.Authorization;
[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly AppDbContext _context;
private readonly JwtService _jwtService;
    public UserController(AppDbContext context,JwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _context.Users.Select(u => new
        {   
            u.Id,
            u.Name,
            u.Email,
            u.Phone,
            u.Role
        }).ToListAsync();
        return Ok(users);
    }
    [HttpPost("register")]
 
    public async Task<IActionResult> RegisterUser([FromBody] RegisterUserDto dto)
    {
        var existingUser = await _context.Users.AnyAsync(u => u.Email == dto.Email);
        if (existingUser)
        {
            return BadRequest(new { Error = "Email already exists." });
        }
        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            Phone = dto.Phone,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = backend.Enums.UserRole.Customer
        };
          _context.Users.Add(user);

    await _context.SaveChangesAsync();
        return Ok(
           new
           {
               message = "Registration successful",
               user.Id,
               user.Name,
               user.Email,
               user.Phone
           }
        );
    }

[HttpPost("register-restaurant-owner")]
public async Task<IActionResult> RegisterRestaurantOwner(
    RegisterRestaurantOwnerDto dto)
{
    var existingUser = await _context.Users
        .AnyAsync(u => u.Email == dto.Email);

    if (existingUser)
    {
        return BadRequest(new
        {
            message = "Email already exists"
        });
    }

    var user = new User
    {
        Name = dto.Name,
        Email = dto.Email,
        Phone = dto.Phone,
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
        Role = UserRole.RestaurantOwner,
        IsActive = true
    };

    var restaurant = new Restaurant
    {
        Owner = user,
        Name = dto.RestaurantName,
        Description = dto.Description,
        Phone = dto.RestaurantPhone,
        Address = dto.Address,
        City = dto.City,
        State = dto.State,
        Pincode = dto.Pincode,
        Latitude = dto.Latitude,
        Longitude = dto.Longitude,
        IsApproved = false,
        IsOpen = false,
        AcceptingOrders = false
    };

    _context.Users.Add(user);
    _context.Restaurants.Add(restaurant);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Restaurant owner registered successfully. Waiting for admin approval.",
        userId = user.Id,
        restaurantId = restaurant.Id
    });
}

[HttpPost("register-delivery-partner")]
public async Task<IActionResult> RegisterDeliveryPartner(
    RegisterDeliveryPartnerDto dto)
{
    var existingUser = await _context.Users
        .AnyAsync(u => u.Email == dto.Email);

    if (existingUser)
    {
        return BadRequest(new
        {
            message = "Email already exists"
        });
    }

    var user = new User
    {
        Name = dto.Name,
        Email = dto.Email,
        Phone = dto.Phone,
        PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
        Role = UserRole.DeliveryPartner,
        IsActive = true
    };

    var deliveryPartner = new DeliveryPartner
    {
        User = user,
        VehicleType = dto.VehicleType,
        VehicleNumber = dto.VehicleNumber,
        IsOnline = false,
        IsVerified = false
    };

    _context.Users.Add(user);
    _context.DeliveryPartners.Add(deliveryPartner);

    await _context.SaveChangesAsync();

    return Ok(new
    {
        message = "Delivery partner registered successfully. Waiting for verification.",
        userId = user.Id,
        deliveryPartnerId = deliveryPartner.Id
    });
}
[HttpPost("login")]
public async Task<IActionResult> Login(LoginUserDto dto)
{
    var user = await _context.Users
        .FirstOrDefaultAsync(u => u.Email == dto.Email);

    if (user == null)
    {
        return Unauthorized("Invalid email or password");
    }

    bool isPasswordValid = BCrypt.Net.BCrypt.Verify(
        dto.Password,
        user.PasswordHash
    );

    if (!isPasswordValid)
    {
        return Unauthorized("Invalid email or password");
    }

    if (!user.IsActive)
    {
        return Unauthorized("Your account is inactive or pending approval");
    }

    var token = _jwtService.GenerateToken(user);

    return Ok(new
    {
        message = "Login successful",
        token = token,
        user = new
        {
            user.Id,
            user.Name,
            user.Email,
            user.Phone,
            role = user.Role.ToString()
        }
    });
}



}