
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  toggleOnline,
  getMyOnlineStatus,
} from "@/services/deliveryPartnerService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function DeliveryDashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await getMyOnlineStatus();
        setIsOnline(response.isOnline);
      } catch (error) {
        toast.error("Failed to fetch online status");
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, []);

  const handleToggleOnline = async () => {
    try {
      setUpdating(true);

      const response = await toggleOnline();
      setIsOnline(response.isOnline);

      toast.success(response.message);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.response?.data ||
        "Failed to update online status"
      );
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Delivery Dashboard</h1>

      <Card>
        <CardHeader>
          <CardTitle>Delivery Availability</CardTitle>
        </CardHeader>

        <CardContent>
          <p className="mb-4 text-sm text-gray-500">
            {loading
              ? "Checking availability..."
              : isOnline
                ? "You are currently available for deliveries."
                : "You are currently offline."}
          </p>

          <Button
            onClick={handleToggleOnline}
            disabled={loading || updating}
            className={isOnline ? "bg-red-600 hover:bg-red-700" : ""}
          >
            {loading
              ? "Loading..."
              : updating
                ? "Please wait..."
                : isOnline
                  ? "Go Offline"
                  : "Go Online"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Available Requests</CardTitle>
        </CardHeader>

        <CardContent>
          <p className="mb-4 text-sm text-gray-500">
            View available delivery requests and accept orders for delivery.
          </p>

          <Button
            onClick={() => navigate("/delivery/requests")}
            variant="outline"
          >
            View Requests
          </Button>
        </CardContent>
      </Card>
      <Card>
  <CardHeader>
    <CardTitle>My Active Deliveries</CardTitle>
  </CardHeader>

  <CardContent>
    <p className="mb-4 text-sm text-gray-500">
      View your accepted orders and manage ongoing deliveries.
    </p>

    <Button
      onClick={() => navigate("/delivery/my-deliveries")}
      variant="outline"
    >
      View My Deliveries
    </Button>
  </CardContent>
</Card>
<Card>
  <CardHeader>
    <CardTitle>Delivery History</CardTitle>
  </CardHeader>

  <CardContent>
    <p className="mb-4 text-sm text-gray-500">
      View all your successfully completed deliveries.
    </p>

    <Button
      onClick={() => navigate("/delivery/history")}
      variant="outline"
    >
      View Delivery History
    </Button>
  </CardContent>
</Card>
    </div>
  );
}

export default DeliveryDashboard;
