using backend.Model;
using backend.Enums;
namespace backend.DTOs;

public class UpdateDeliveryStatusDto
{
    public OrderStatus Status { get; set; }
}