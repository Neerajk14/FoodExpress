import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRestaurantOrderDetails } from "@/services/restaurantOrderService";
import { toast } from "react-toastify";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function RestaurantOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await getRestaurantOrderDetails(id);
        setOrder(response);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to fetch order details"
        );
      } finally {
        setLoading(false);
      }
    };
  const interval = setInterval(fetchOrder, 5000);

  return () => clearInterval(interval);
    fetchOrder();
  }, [id]);

  if (loading) return <p className="p-6">Loading order details...</p>;

  if (!order) return <p className="p-6">Order not found.</p>;

  const orderStatuses = [
    "Pending",
    "Accepted",
    "Rejected",
    "Preparing",
    "Ready For Pickup",
    "Picked Up",
    "Out For Delivery",
    "Delivered",
    "Cancelled",
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
     <Button variant="outline" onClick={() => navigate(-1)}>
         ←   Back to Dashboard
        </Button>

      <Card>
        <CardHeader>
          <CardTitle>Order Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p><strong>Order ID:</strong> {order.id}</p>
          <p>
            <strong>Status:</strong>{" "}
            {typeof order.status === "number"
              ? orderStatuses[order.status]
              : order.status}
          </p>
          <p>
            <strong>Order Date:</strong>{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
          <p><strong>Total Amount:</strong> ₹{order.totalAmount}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Customer Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p><strong>Name:</strong> {order.customer?.name}</p>
          <p><strong>Phone:</strong> {order.customer?.phone}</p>
        </CardContent>
      </Card>
<Card>
  <CardHeader>
    <CardTitle>Delivery Partner Information</CardTitle>
  </CardHeader>

  <CardContent className="space-y-2">
    {order.deliveryPartner ? (
      <>
        <p>
          <strong>Name:</strong>{" "}
          {order.deliveryPartner.name}
        </p>

        <p>
          <strong>Phone:</strong>{" "}
          {order.deliveryPartner.phone}
        </p>

        <p>
          <strong>Vehicle Type:</strong>{" "}
          {order.deliveryPartner.vehicleType}
        </p>

        <p>
          <strong>Vehicle Number:</strong>{" "}
          {order.deliveryPartner.vehicleNumber}
        </p>
      </>
    ) : (
      <p className="text-sm text-orange-600">
        Waiting for a delivery partner to accept the request...
      </p>
    )}
  </CardContent>
</Card>
      <Card>
        <CardHeader>
          <CardTitle>Delivery Address</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p>{order.deliveryAddress?.addressLine}</p>
          <p>
            {order.deliveryAddress?.city},{" "}
            {order.deliveryAddress?.state} -{" "}
            {order.deliveryAddress?.pincode}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ordered Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {order.items?.map((item, index) => (
            <div
              key={index}
              className="flex justify-between border-b pb-3"
            >
              <div>
                <p className="font-medium">{item.foodName}</p>
                <p className="text-sm text-gray-500">
                  ₹{item.price} × {item.quantity}
                </p>
              </div>
              <p className="font-semibold">₹{item.totalPrice}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default RestaurantOrderDetails;