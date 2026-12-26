import { useEffect, useState } from "react";
import {
  getAvailableRequests,
  acceptDeliveryRequest,
} from "@/services/deliveryPartnerService";
import { toast } from "react-toastify";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function AvailableRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    try {
      const response = await getAvailableRequests();
      setRequests(response);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to fetch delivery requests",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (id) => {
    try {
      setAcceptingId(id);

       await acceptDeliveryRequest(id);

      toast.success("Delivery request accepted!");

      navigate("/delivery/my-deliveries");

      toast.success("Delivery request accepted!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data ||
          "Failed to accept request",
      );
    } finally {
      setAcceptingId(null);
    }
  };

  if (loading) {
    return <p className="p-6">Loading requests...</p>;
  }

  return (
    <div className="space-y-6 p-6">
      <Button variant="outline" onClick={() => navigate("/delivery")}>
        ← Back to Cart
      </Button>
      <h1 className="text-2xl font-bold">Available Delivery Requests</h1>

      {requests.length === 0 ? (
        <p className="text-gray-500">No delivery requests available.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <CardTitle>Delivery Request</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <p className="text-sm">
                  <strong>Request ID:</strong> {request.id}
                </p>

                <p className="text-sm">
                  <strong>Order ID:</strong> {request.orderId}
                </p>
                <div className="space-y-2 rounded-lg bg-gray-50 p-3">
                  <h3 className="font-semibold text-green-700">
                    📍 Pickup Location
                  </h3>

                  <p className="text-sm font-medium">
                    {request.restaurantName}
                  </p>

                  <p className="text-sm text-gray-600">
                    {request.pickupAddress}, {request.pickupCity},{" "}
                    {request.pickupState} - {request.pickupPincode}
                  </p>
                </div>

                <div className="space-y-2 rounded-lg bg-gray-50 p-3">
                  <h3 className="font-semibold text-orange-700">
                    📍 Delivery Location
                  </h3>

                  <p className="text-sm text-gray-600">
                    {request.deliveryAddress}
                  </p>

                  <p className="text-sm text-gray-600">
                    Landmark: {request.landmark || "N/A"}
                  </p>

                  <p className="text-sm text-gray-600">
                    {request.deliveryCity}, {request.deliveryState} -{" "}
                    {request.deliveryPincode}
                  </p>
                </div>
                <p className="text-sm">
                  <strong>Expires At:</strong>{" "}
                  {new Date(request.expiresAt).toLocaleString()}
                </p>

                <Button
                  onClick={() => handleAccept(request.id)}
                  disabled={acceptingId !== null}
                  className="w-full"
                >
                  {acceptingId === request.id
                    ? "Accepting..."
                    : "Accept Delivery"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default AvailableRequests;
