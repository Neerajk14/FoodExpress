import { useEffect, useState } from "react";
import { getDeliveryHistory } from "@/services/deliveryPartnerService";
import { toast } from "react-toastify";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
function DeliveryHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalDeliveries, setTotalDeliveries] = useState(0);
 const navigate= useNavigate();
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await getDeliveryHistory();
        setHistory(response.deliveries || []);
        setTotalDeliveries(response.totalDeliveries);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            error.response?.data ||
            "Failed to fetch delivery history",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <p className="p-6">Loading delivery history...</p>;
  }

  return (
    <div className="space-y-6 p-6">
       <Button
        variant="outline"
        onClick={() => navigate("/delivery")}
      >
        ← Back to Cart
      </Button>
      <h1 className="text-2xl font-bold">Delivery History</h1>
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-linear-to-r from-orange-50 to-white p-5 shadow-sm transition hover:shadow-md">
        <div>
          <h3 className="text-sm font-medium text-gray-500">
            Total Completed Deliveries
          </h3>
          <p className="mt-1 text-3xl font-bold text-gray-900">
            {totalDeliveries ?? 0}
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-2xl"></div>
      </div>

      {history.length === 0 ? (
        <p className="text-gray-500">No completed deliveries yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {history.map((item) => (
            <Card key={item.deliveryRequestId}>
              <CardHeader>
                <CardTitle>Completed Delivery</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                <p>
                  <strong>Order ID:</strong> {item.orderId}
                </p>

                <p>
                  <strong>Status:</strong> Delivered
                </p>
                <p>
                  <strong>Restaurant:</strong> {item.restaurantName}
                </p>

                <p>
                  <strong>Delivery Address:</strong> {item.deliveryAddress}
                </p>

                <p>
                  <strong>City:</strong> {item.city}
                </p>

                <p>
                  <strong>Delivered At:</strong>{" "}
                  {item.deliveredAt
                    ? new Date(item.deliveredAt).toLocaleString()
                    : "N/A"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default DeliveryHistory;
