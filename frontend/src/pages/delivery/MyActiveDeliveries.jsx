import { useEffect, useState ,useRef} from "react";
import {
  getMyActiveDeliveries,
  updateDeliveryOrderStatus,
  updateDeliveryLocation
} from "@/services/deliveryPartnerService";
import { toast } from "react-toastify";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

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

function MyActiveDeliveries() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const navigate = useNavigate();

const lastLocationUpdate = useRef(0);

useEffect(() => {
  // Check if any delivery is Out For Delivery
  const isOutForDelivery = deliveries.some(
    (delivery) => delivery.orderStatus === 6
  );

  if (!isOutForDelivery) return;

  if (!navigator.geolocation) {
    toast.error("Geolocation is not supported by your browser");
    return;
  }

  const watchId = navigator.geolocation.watchPosition(
    async (position) => {
      try {
        const now = Date.now();

        // Send location at most once every 5 seconds
        if (now - lastLocationUpdate.current < 5000) return;

        lastLocationUpdate.current = now;

        await updateDeliveryLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

      } catch (error) {
        console.error("Location update failed:", error);
      }
    },
    (error) => {
      console.error("Location error:", error);

      if (error.code === 1) {
        toast.error("Please allow location permission for live tracking");
      }
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 15000,
    }
  );

  // Stop tracking when component unmounts or delivery status changes
  return () => {
    navigator.geolocation.clearWatch(watchId);
  };

}, [deliveries]);


  const fetchDeliveries = async () => {
    try {
      const response = await getMyActiveDeliveries();
      setDeliveries(response);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to fetch active deliveries",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      const response = await updateDeliveryOrderStatus(orderId, status);

      toast.success(response.message || "Delivery status updated!");

      await fetchDeliveries();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to update delivery status",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  if (loading) {
    return <p className="p-6">Loading active deliveries...</p>;
  }

  return (
    <div className="space-y-6 p-6">
      <Button variant="outline" onClick={() => navigate("/delivery")}>
        ← Back to Cart
      </Button>
      <h1 className="text-2xl font-bold">My Active Deliveries</h1>

      {deliveries.length === 0 ? (
        <p className="text-gray-500">No active deliveries assigned.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {deliveries.map((delivery) => (
            <Card key={delivery.requestId}>
              <CardHeader>
                <CardTitle>Active Delivery</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <p>
                  <strong>Order ID:</strong> {delivery.orderId}
                </p>

                <p>
                  <strong>Restaurant:</strong> {delivery.restaurantName}
                </p>

                <h3 className="font-semibold text-green-700">
                  📍 Pickup Location
                </h3>
                <p className="text-sm text-gray-600">
                  {delivery.pickupAddress}, {delivery.pickupCity},{" "}
                  {delivery.pickupState} - {delivery.pickupPincode}
                </p>

                <p>
                  <strong>Delivery Address:</strong> {delivery.deliveryAddress}
                </p>

                <p>
                  <strong>Landmark:</strong> {delivery.landmark}
                </p>

                <p>
                  <strong>City:</strong> {delivery.city}, {delivery.state} -{" "}
                  {delivery.pincode}
                </p>

                <p>
                  <strong>Order Status:</strong>{" "}
                  {orderStatuses[delivery.orderStatus] || "Unknown"}
                </p>

                {delivery.orderStatus === 4 && (
                  <Button
                    className="w-full"
                    disabled={updatingId !== null}
                    onClick={() => handleStatusUpdate(delivery.orderId, 5)}
                  >
                    {updatingId === delivery.orderId
                      ? "Updating..."
                      : "Pick Up"}
                  </Button>
                )}

                {delivery.orderStatus === 5 && (
                  <Button
                    className="w-full"
                    disabled={updatingId !== null}
                    onClick={() => handleStatusUpdate(delivery.orderId, 6)}
                  >
                    {updatingId === delivery.orderId
                      ? "Updating..."
                      : "Out For Delivery"}
                  </Button>
                )}

                {delivery.orderStatus === 6 && (
                  <Button
                    className="w-full"
                    disabled={updatingId !== null}
                    onClick={() => handleStatusUpdate(delivery.orderId, 7)}
                  >
                    {updatingId === delivery.orderId
                      ? "Updating..."
                      : "Delivered"}
                  </Button>
                )}

                {delivery.orderStatus === 7 && (
                  <p className="text-center font-semibold text-green-600">
                    Delivery Completed
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyActiveDeliveries;
