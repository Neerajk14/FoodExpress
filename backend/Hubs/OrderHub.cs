using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using backend.data;
using backend.Enums;

namespace backend.Hubs;

[Authorize]
public class OrderHub : Hub
{
    private readonly AppDbContext _context;

    public OrderHub(AppDbContext context)
    {
        _context = context;
    }

    public async Task JoinOrderGroup(Guid orderId)
    {
        var userId = Context.User?
            .FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var parsedUserId))
            throw new HubException("Invalid user");

        bool isCustomer = await _context.Orders
            .AnyAsync(o =>
                o.Id == orderId &&
                o.CustomerId == parsedUserId);

        bool isDeliveryPartner = await _context.DeliveryRequests
            .AnyAsync(r =>
                r.OrderId == orderId &&
                r.Partner != null &&
                r.Partner.UserId == parsedUserId &&
                r.Status == DeliveryRequestStatus.Accepted);

        if (!isCustomer && !isDeliveryPartner)
            throw new HubException("Unauthorized access");

        await Groups.AddToGroupAsync(
            Context.ConnectionId,
            $"order-{orderId}"
        );
    }

    public async Task LeaveOrderGroup(Guid orderId)
    {
        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId,
            $"order-{orderId}"
        );
    }
}