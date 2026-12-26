using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using backend.data;
using backend.Model;
using backend.DTOs;
using System.Security.Claims;
using backend.Enums;
using System;
namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Customer")]
public class OrderController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    public OrderController(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }
    [HttpGet("checkout-config")]
    public IActionResult GetCheckoutConfig()
    {
        var deliveryFee = _configuration.GetValue<decimal>(
            "OrderSettings:DeliveryFee"
        );

        return Ok(new
        {
            DeliveryFee = deliveryFee
        });
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateOrder(CreateOrderDto dto)
    {
        // 1. Get logged-in customer ID
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (string.IsNullOrEmpty(userId))
            return Unauthorized("Customer not authenticated");

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        // 2. Validate restaurant and address IDs
        if (dto.RestaurantId == Guid.Empty ||
            dto.DeliveryAddressId == Guid.Empty)
        {
            return BadRequest("Invalid restaurant or address");
        }

        // 3. Validate restaurant availability
        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r =>
                r.Id == dto.RestaurantId &&
                r.IsApproved &&
                r.IsOpen &&
                r.AcceptingOrders
            );

        if (restaurant == null)
            return BadRequest("Restaurant is not available for orders");

        // 4. Validate delivery address ownership
        var address = await _context.Addresses
            .FirstOrDefaultAsync(a =>
                a.Id == dto.DeliveryAddressId &&
                a.UserId == customerId
            );

        if (address == null)
            return BadRequest("Invalid delivery address");

        // 5. Validate order items
        if (dto.Items == null || !dto.Items.Any())
            return BadRequest("Order must contain at least one item");

        // 6. Validate food IDs and quantities
        if (dto.Items.Any(i => i.FoodItemId == Guid.Empty))
            return BadRequest("Invalid food item ID");

        if (dto.Items.Any(i => i.Quantity < 1 || i.Quantity > 50))
            return BadRequest("Quantity must be between 1 and 50");

        // 7. Get requested food item IDs
        var foodItemIds = dto.Items
            .Select(i => i.FoodItemId)
            .ToList();

        // 8. Check duplicate food items
        if (foodItemIds.Distinct().Count() != foodItemIds.Count)
            return BadRequest("Duplicate food items are not allowed");

        // 9. Fetch and validate food items
        var foodItems = await _context.FoodItems
            .Include(f => f.Category)
            .Where(f =>
                foodItemIds.Contains(f.Id) &&
                f.RestaurantId == dto.RestaurantId &&
                f.IsAvailable &&
                f.Category.IsActive
            )
            .ToListAsync();

        if (foodItems.Count != foodItemIds.Count)
            return BadRequest("Some food items are invalid or unavailable");

        // 10. Create food item lookup
        var foodItemDictionary = foodItems.ToDictionary(f => f.Id);

        // 11. Calculate subtotal using database prices
        decimal subTotal = 0;

        foreach (var item in dto.Items)
        {
            var foodItem = foodItemDictionary[item.FoodItemId];

            subTotal += foodItem.Price * item.Quantity;
        }

        subTotal = Math.Round(subTotal, 2);

        // 12. Calculate delivery fee, tax and total
        decimal deliveryFee = _configuration.GetValue<decimal>("OrderSettings:DeliveryFee", 40); // Default to 40 if not set
        decimal tax = Math.Round(subTotal * 0.05m, 2);
        decimal totalAmount = subTotal + deliveryFee + tax;

        // 13. Create order
        var order = new Order
        {
            CustomerId = customerId,
            RestaurantId = dto.RestaurantId,
            DeliveryAddressId = dto.DeliveryAddressId,

            SubTotal = subTotal,
            DeliveryFee = deliveryFee,
            Tax = tax,
            TotalAmount = totalAmount,

            Status = OrderStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        // 14. Create order items
        foreach (var item in dto.Items)
        {
            var foodItem = foodItemDictionary[item.FoodItemId];

            var orderItem = new OrderItem
            {
                OrderId = order.Id,
                FoodItemId = foodItem.Id,
                FoodName = foodItem.Name,
                Price = foodItem.Price,
                Quantity = item.Quantity,
                TotalPrice = foodItem.Price * item.Quantity
            };

            order.OrderItems.Add(orderItem);
        }

        // 15. Save order and payment in one transaction
        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        try
        {
            _context.Orders.Add(order);

            var payment = new Payment
            {
                OrderId = order.Id,
                Amount = totalAmount,
                PaymentMethod = dto.PaymentMethod,
                Status = dto.PaymentMethod == PaymentMethod.CashOnDelivery
                    ? PaymentStatus.Pending
                    : PaymentStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            _context.Payments.Add(payment);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            // 16. Return response
            return Ok(new
            {
                Message = "Order placed successfully",
                OrderId = order.Id,
                PaymentId = payment.Id,
                SubTotal = subTotal,
                DeliveryFee = deliveryFee,
                Tax = tax,
                Amount = totalAmount,
                PaymentStatus = payment.Status,
                OrderStatus = order.Status
            });
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();

            return StatusCode(
                500,
                "Something went wrong while placing order"
            );
        }
    }


    [HttpPatch("cancel/{id:guid}")]
    public async Task<IActionResult> CancelOrder(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        await using var transaction =
            await _context.Database.BeginTransactionAsync();

        var order = await _context.Orders
            .FirstOrDefaultAsync(o =>
                o.Id == id &&
                o.CustomerId == customerId);

        if (order == null)
            return NotFound("Order not found");

        if (order.Status != OrderStatus.Pending &&
            order.Status != OrderStatus.Accepted)
        {
            return BadRequest("This order cannot be cancelled");
        }

        var timeDifference = DateTime.UtcNow - order.CreatedAt;

        if (timeDifference.TotalSeconds > 60)
        {
            return BadRequest(
                "Cancellation time has expired. You can cancel only within 1 minute.");
        }

        var payment = await _context.Payments
            .FirstOrDefaultAsync(p => p.OrderId == order.Id);

        // Successful payment requires refund handling
        if (payment != null &&
            payment.Status == PaymentStatus.Successful)
        {
            return BadRequest(
                "Payment is already completed. Refund processing is required.");
        }

        order.Status = OrderStatus.Cancelled;

        if (payment != null &&
            payment.Status == PaymentStatus.Pending)
        {
            payment.Status = PaymentStatus.Failed;
        }

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return Ok(new
        {
            Message = "Order cancelled successfully",
            OrderId = order.Id,
            OrderStatus = order.Status,
            PaymentStatus = payment?.Status
        });
    }
    // Get customer's orders
    [HttpGet("my-orders")]
    public async Task<IActionResult> GetMyOrders(int page = 1,
        int pageSize = 10)
    {
        if (page < 1)
            return BadRequest("Page must be greater than 0");

        if (pageSize < 1 || pageSize > 50)
            return BadRequest("Page size must be between 1 and 50");
        // Get logged-in customer ID
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        var totalOrders = await _context.Orders
            .CountAsync(o => o.CustomerId == customerId);

        var orders = await _context.Orders
            .Where(o => o.CustomerId == customerId)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                o.Id,
                RestaurantName = o.Restaurant.Name,
                RestaurantImage = o.Restaurant.ImageUrl,
                o.SubTotal,
                o.DeliveryFee,
                o.Tax,
                o.TotalAmount,
                o.Status,
                o.CreatedAt,

                Items = o.OrderItems.Select(item => new
                {
                    item.FoodName,
                    item.Price,
                    item.Quantity,
                    item.TotalPrice
                }),
                Payment = _context.Payments
    .Where(p => p.OrderId == o.Id)
    .Select(p => new
    {
        p.PaymentMethod,
        p.Status,
        p.Amount,
        p.TransactionId,
        p.PaidAt
    })
    .FirstOrDefault()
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
    // Get order details by ID
    [HttpGet("details/{id:guid}")]
    public async Task<IActionResult> GetOrderDetails(Guid id)
    {
        // Get logged-in customer ID
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");


        var order = await _context.Orders
            .Where(o =>
                o.Id == id &&
                o.CustomerId == customerId
            )
            .Select(o => new
            {
                o.Id,

                RestaurantName = o.Restaurant.Name,
                RestaurantImage = o.Restaurant.ImageUrl,
                RestaurantAddress = o.Restaurant.Address,
                RestaurantLatitude = o.Restaurant.Latitude,
RestaurantLongitude = o.Restaurant.Longitude,
                DeliveryAddress = new
                {
                    o.DeliveryAddress.AddressLine,
                    o.DeliveryAddress.City,
                    o.DeliveryAddress.State,
                    o.DeliveryAddress.Pincode,
                    o.DeliveryAddress.Latitude,
                    o.DeliveryAddress.Longitude
                },

                o.SubTotal,
                o.DeliveryFee,
                o.Tax,
                o.TotalAmount,
                o.Status,
                o.CreatedAt,
                o.DeliveredAt,

                Items = o.OrderItems.Select(item => new
                {
                    item.FoodName,
                    item.Price,
                    item.Quantity,
                    item.TotalPrice
                }),
                Payment = _context.Payments
    .Where(p => p.OrderId == o.Id)
    .Select(p => new
    {
        p.PaymentMethod,
        p.Status,
        p.Amount,
        p.TransactionId,
        p.PaidAt
    })
    .FirstOrDefault()
            })
            .FirstOrDefaultAsync();

        if (order == null)
            return NotFound("Order not found");

        return Ok(order);
    }

    // Track order  
    [HttpGet("track/{id:guid}")]
    public async Task<IActionResult> TrackOrder(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        var order = await _context.Orders
            .Where(o =>
                o.Id == id &&
                o.CustomerId == customerId
            )
            .Select(o => new
            {
                o.Id,
                o.Status,
                o.CreatedAt,
                o.DeliveredAt,

                RestaurantName = o.Restaurant.Name,

                DeliveryPartner = _context.DeliveryPartners
                    .Where(p => p.Id == o.DeliveryPartnerId)
                    .Select(p => new
                    {
                        p.Id,
                        p.VehicleType,
                        p.VehicleNumber,
                        p.Latitude,
                        p.Longitude,
                        p.LastLocationUpdatedAt
                    })
                    .FirstOrDefault()
            })
            .FirstOrDefaultAsync();

        if (order == null)
            return NotFound("Order not found");

        return Ok(order);
    }


    [HttpPost("reorder/{id:guid}")]
    public async Task<IActionResult> Reorder(Guid id)
    {
        // Get logged-in customer ID
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        // Find previous order
        var previousOrder = await _context.Orders
            .Include(o => o.OrderItems)
            .FirstOrDefaultAsync(o =>
                o.Id == id &&
                o.CustomerId == customerId
            );

        if (previousOrder == null)
            return NotFound("Previous order not found");

        var previousPayment = await _context.Payments
   .FirstOrDefaultAsync(p => p.OrderId == previousOrder.Id);

        if (previousPayment == null)
            return BadRequest("Previous order payment not found");

        // Check restaurant availability
        var restaurant = await _context.Restaurants
            .FirstOrDefaultAsync(r =>
                r.Id == previousOrder.RestaurantId &&
                r.IsApproved &&
                r.IsOpen &&
                r.AcceptingOrders
            );

        if (restaurant == null)
            return BadRequest("Restaurant is not available");

        // Check customer's delivery address
        var address = await _context.Addresses
            .FirstOrDefaultAsync(a =>
                a.Id == previousOrder.DeliveryAddressId &&
                a.UserId == customerId
            );

        if (address == null)
            return BadRequest("Previous delivery address is unavailable");
        // Get previous order food item IDs
        var foodItemIds = previousOrder.OrderItems
            .Select(i => i.FoodItemId)
            .ToList();

        // Fetch currently available food items
        var foodItems = await _context.FoodItems
            .Include(f => f.Category)
            .Where(f =>
                foodItemIds.Contains(f.Id) &&
                f.RestaurantId == previousOrder.RestaurantId &&
                f.IsAvailable &&
                f.Category.IsActive
            )
            .ToListAsync();

        // Check all items are available
        if (foodItems.Count != foodItemIds.Distinct().Count())
            return BadRequest("Some food items are no longer available");

        // Calculate new subtotal
        decimal subTotal = 0;

        foreach (var previousItem in previousOrder.OrderItems)
        {
            var foodItem = foodItems
                .First(f => f.Id == previousItem.FoodItemId);

            subTotal += foodItem.Price * previousItem.Quantity;
        }

        subTotal = Math.Round(subTotal, 2);

        // Calculate delivery fee
        decimal deliveryFee = 40;

        // Calculate tax
        decimal tax = Math.Round(subTotal * 0.05m, 2);

        // Calculate total amount
        decimal totalAmount = subTotal + deliveryFee + tax;

        // Create new order
        var newOrder = new Order
        {
            CustomerId = customerId,
            RestaurantId = previousOrder.RestaurantId,
            DeliveryAddressId = previousOrder.DeliveryAddressId,

            SubTotal = subTotal,
            DeliveryFee = deliveryFee,
            Tax = tax,
            TotalAmount = totalAmount,

            Status = OrderStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };
        // Create new OrderItems
        foreach (var previousItem in previousOrder.OrderItems)
        {
            var foodItem = foodItems
                .First(f => f.Id == previousItem.FoodItemId);

            var orderItem = new OrderItem
            {
                OrderId = newOrder.Id,
                FoodItemId = foodItem.Id,
                FoodName = foodItem.Name,
                Price = foodItem.Price,
                Quantity = previousItem.Quantity,
                TotalPrice = foodItem.Price * previousItem.Quantity
            };

            newOrder.OrderItems.Add(orderItem);
        }
        // Save new order and payment using transaction
        using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            // Add new order with its order items
            _context.Orders.Add(newOrder);

            // Create new payment
            var payment = new Payment
            {
                OrderId = newOrder.Id,
                Amount = totalAmount,
                PaymentMethod = previousPayment.PaymentMethod,
                Status = PaymentStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            _context.Payments.Add(payment);

            // Save changes
            await _context.SaveChangesAsync();

            // Commit transaction
            await transaction.CommitAsync();

            return Ok(new
            {
                Message = "Order placed successfully through reorder",
                OrderId = newOrder.Id,
                PaymentId = payment.Id,
                Amount = payment.Amount,
                OrderStatus = newOrder.Status,
                PaymentStatus = payment.Status
            });
        }
        catch (Exception)
        {
            await transaction.RollbackAsync();

            return StatusCode(500, "Something went wrong while reordering");
        }
    }

    [HttpPost("payment/success/{orderId:guid}")]
    public async Task<IActionResult> ConfirmPayment(Guid orderId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out Guid customerId))
            return Unauthorized("Invalid customer ID");

        var order = await _context.Orders
            .FirstOrDefaultAsync(o =>
                o.Id == orderId &&
                o.CustomerId == customerId);

        if (order == null)
            return NotFound("Order not found");

        if (order.Status == OrderStatus.Cancelled)
            return BadRequest("Cancelled order cannot be paid");

        var payment = await _context.Payments
            .FirstOrDefaultAsync(p => p.OrderId == orderId);

        if (payment == null)
            return NotFound("Payment record not found");

        if (payment.PaymentMethod != PaymentMethod.OnlinePayment)
            return BadRequest("Online payment is not applicable for COD orders");

        if (payment.Status == PaymentStatus.Successful)
            return BadRequest("Payment already completed");

        if (payment.Status != PaymentStatus.Pending)
            return BadRequest("Payment cannot be processed");

        payment.Status = PaymentStatus.Successful;
        payment.PaidAt = DateTime.UtcNow;
        payment.TransactionId = $"FAKE-{Guid.NewGuid()}";

        await _context.SaveChangesAsync();

        return Ok(new
        {
            Message = "Payment successful",
            OrderId = order.Id,
            PaymentId = payment.Id,
            TransactionId = payment.TransactionId,
            Amount = payment.Amount,
            PaymentStatus = payment.Status,
            PaidAt = payment.PaidAt
        });
    }

}
