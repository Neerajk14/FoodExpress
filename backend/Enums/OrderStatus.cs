namespace backend.Enums;

public enum OrderStatus
{
    Pending,
    Accepted,
    Rejected,
    Preparing,
    ReadyForPickup,
    PickedUp,
    OutForDelivery,
    Delivered,
    Cancelled
}