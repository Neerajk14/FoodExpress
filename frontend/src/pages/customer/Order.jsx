import { useEffect, useState } from "react";
import { getMyOrders } from "@/services/orderService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function Orders() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
const navigate = useNavigate();
  const orderStatus = [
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
  const paymentMethods = ["Cash on Delivery", "Online Payment"];

  const paymentStatuses = ["Pending", "Successful", "Failed", "Refunded"];
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getMyOrders(page, 10);
      setData(response);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page]);

  if (loading) {
    return <div className="p-8 text-center">Loading orders...</div>;
  }

  const orders = data?.orders || [];

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">My Orders</h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border p-10 text-center">
          <h2 className="text-xl font-semibold">No Orders Yet</h2>
          <p className="mt-2 text-gray-500">
            Your placed orders will appear here.
          </p>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="space-y-4 rounded-xl border p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{order.restaurantName}</h2>
                <p className="text-sm text-gray-500">Order ID: {order.id}</p>
                <p className="text-sm text-gray-500">
                  {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>

              <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-orange-700">
                {orderStatus[order.status] || "Unknown"}
              </span>
            </div>
            <button
              onClick={() => navigate(`/customer/orders/${order.id}`)}
              className="w-full rounded-lg bg-orange-500 py-2 font-semibold text-white hover:bg-orange-600"
            >
              View Details
            </button>
            <div className="space-y-2 border-t pt-3">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between gap-3">
                  <span>
                    {item.foodName} × {item.quantity}
                  </span>
                  <span>₹{item.totalPrice}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t pt-3">
              <h3 className="font-semibold">Payment Details</h3>

              <div className="flex justify-between text-sm">
                <span>Payment Method</span>
                <span className="font-medium">
                  {paymentMethods[order.payment?.paymentMethod] || "Unknown"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span>Payment Status</span>
                <span className="font-medium">
                  {paymentStatuses[order.payment?.status] || "Unknown"}
                </span>
              </div>
            </div>

            <div className="space-y-1 border-t pt-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{order.subTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>₹{order.deliveryFee}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>₹{order.tax}</span>
              </div>
              <div className="flex justify-between border-t pt-2 text-lg font-bold">
                <span>Total</span>
                <span>₹{order.totalAmount}</span>
              </div>
            </div>
          </div>
        ))
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            disabled={!data.hasPreviousPage}
            onClick={() => setPage((p) => p - 1)}
            className="rounded border px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span>
            Page {data.currentPage} of {data.totalPages}
          </span>

          <button
            disabled={!data.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
            className="rounded border px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Orders;
