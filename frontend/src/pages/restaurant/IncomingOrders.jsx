import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  getIncomingOrders,
  acceptOrder,
  rejectOrder,updateOrderStatus
} from "../../services/restaurantOrderService";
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

function IncomingOrders() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const navigate = useNavigate();
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getIncomingOrders(page, 10);

      setOrders(response.orders);
      setPagination(response);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page]);

  const handleUpdateStatus = async (id, status) => {
  try {
    await updateOrderStatus(id, status);
    toast.success("Order status updated successfully");
    fetchOrders();
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Failed to update order status"
    );
  }
};

  const handleAction = async (id, action) => {
    try {
      setActionLoading(id);

      if (action === "accept") {
        await acceptOrder(id);
        toast.success("Order accepted successfully");
      } else {
        await rejectOrder(id);
        toast.success("Order rejected successfully");
      }

      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return <p className="p-6 text-center">Loading orders...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <Button variant="outline" onClick={() => navigate("/restaurant")}>
        ← Back to Dashboard
      </Button>
      {" "}
      <br /> <br />
      <h1 className="mb-6 text-2xl font-bold">Incoming Orders</h1>
      {orders.length === 0 ? (
        <p className="rounded-lg bg-white p-6 text-center text-gray-500 shadow">
          No orders found.
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl bg-white p-5 shadow">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h2 className="font-semibold">
                    Order #{order.id.slice(0, 8)}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <span className="h-fit rounded-full bg-yellow-100 px-3 py-1 text-sm">
                  {orderStatuses[order.status] || "Unknown"}
                </span>
              </div>

              <div className="my-4 space-y-2">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>
                      {item.foodName} × {item.quantity}
                    </span>
                    <span>₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3">
                <p className="font-semibold">Total: ₹{order.totalAmount}</p>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate(`/restaurant/orders/${order.id}`)}
              >
                View Details
              </Button>

              {order.status === 0 && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleAction(order.id, "accept")}
                    disabled={actionLoading === order.id}
                    className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
                  >
                    Accept
                  </button>

                  <button
                    onClick={() => handleAction(order.id, "reject")}
                    disabled={actionLoading === order.id}
                    className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              )}
              {order.status === 1 && (
  <Button
    onClick={() => handleUpdateStatus(order.id, 3)}
  >
    Start Preparing
  </Button>
)}

{order.status === 3 && (
  <Button
    onClick={() => handleUpdateStatus(order.id, 4)}
  >
    Ready For Pickup
  </Button>
)}
            </div>
          ))}
        </div>
      )}
      {pagination?.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            disabled={!pagination.hasPreviousPage}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default IncomingOrders;
