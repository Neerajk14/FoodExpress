import { useEffect, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { useParams, useNavigate } from "react-router-dom";
import { cancelOrder, getOrderDetails } from "@/services/orderService";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function MapUpdater({ locations }) {
  const map = useMap();

  useEffect(() => {
    const validLocations = locations.filter(
      ([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng),
    );

    if (validLocations.length > 0) {
      map.fitBounds(validLocations, {
        padding: [50, 50],
        maxZoom: 15,
      });
    }
  }, [locations, map]);

  return null;
}

function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [partnerLocation, setPartnerLocation] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  const canCancelOrder =
    (order?.status === 0 || order?.status === 1) &&
    order?.payment?.status !== 1 &&
    currentTime - new Date(order?.createdAt).getTime() <= 60 * 1000;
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

  const paymentMethods = ["Cash on Delivery", "Online Payment"];

  const paymentStatuses = ["Pending", "Successful", "Failed", "Refunded"];
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await getOrderDetails(id);
        setOrder(data);
      } catch (error) {
        toast.error("Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  useEffect(() => {
    if (!order || order.status !== 6) return;

    const savedAuth = sessionStorage.getItem("auth");

    if (!savedAuth) return;

    const { token } = JSON.parse(savedAuth);

    const connection = new signalR.HubConnectionBuilder()
      .withUrl("http://localhost:5289/hubs/order", {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .build();

    connection.on("ReceiveLocationUpdate", (data) => {
      if (data.orderId === id) {
        setPartnerLocation({
          latitude: data.latitude,
          longitude: data.longitude,
          updatedAt: data.updatedAt,
        });
      }
    });

    const startConnection = async () => {
      try {
        await connection.start();
        await connection.invoke("JoinOrderGroup", id);
      } catch (error) {
        console.error("SignalR connection failed:", error);
      }
    };

    startConnection();
   
    return () => {
      const stopConnection = async () => {
        try {
          if (connection.state === signalR.HubConnectionState.Connected) {
            await connection.invoke("LeaveOrderGroup", id);
          }
          await connection.stop();
        } catch (error) {
          console.error("SignalR cleanup failed:", error);
        }
      };

      stopConnection();
    };
  }, [order?.status, id]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    try {
      const response = await cancelOrder(id);

      toast.success(response.message || "Order cancelled successfully");

      const updatedOrder = await getOrderDetails(id);
      setOrder(updatedOrder);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data ||
          "Unable to cancel order",
      );
    }
  };

  if (loading) return <div className="p-8 text-center">Loading order...</div>;

  if (!order) return <div className="p-8 text-center">Order not found</div>;
 const restaurantLocation = [
      order?.restaurantLatitude,
      order?.restaurantLongitude,
    ];

    const customerLocation = [
      order?.deliveryAddress?.latitude,
      order?.deliveryAddress?.longitude,
    ];

    const partnerLocationCoords = [
      partnerLocation?.latitude,
      partnerLocation?.longitude,
    ];

    const mapLocations = [
      restaurantLocation,
      customerLocation,
      partnerLocationCoords,
    ]
      .filter(
        ([lat, lng]) =>
          Number.isFinite(Number(lat)) &&
          Number.isFinite(Number(lng)) &&
          lat !== null &&
          lng !== null,
      )
      .map(([lat, lng]) => [Number(lat), Number(lng)]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <Button variant="outline" onClick={() => navigate("/customer/my-orders")}>
        ← Back to Orders
      </Button>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Order Details</h1>

        <span className="rounded-full bg-orange-100 px-4 py-2 font-semibold text-orange-700">
          {orderStatuses[order.status] || "Unknown"}
        </span>
      </div>

      {/* Restaurant Details */}
      <div className="rounded-xl border p-5">
        <h2 className="text-xl font-bold">{order.restaurantName}</h2>
        <p className="text-gray-500">{order.restaurantAddress}</p>
        <p className="mt-2 text-sm text-gray-500">Order ID: {order.id}</p>
        <p className="text-sm text-gray-500">
          Ordered: {new Date(order.createdAt).toLocaleString()}
        </p>
      </div>

      {/* Ordered Items */}
      <div className="rounded-xl border p-5">
        <h2 className="mb-4 text-xl font-bold">Ordered Items</h2>

        {order.items?.map((item, index) => (
          <div key={index} className="flex justify-between border-b py-3">
            <div>
              <p className="font-semibold">{item.foodName}</p>
              <p className="text-sm text-gray-500">
                ₹{item.price} × {item.quantity}
              </p>
            </div>
            <p className="font-semibold">₹{item.totalPrice}</p>
          </div>
        ))}
      </div>

      {/* Delivery Address */}
      <div className="rounded-xl border p-5">
        <h2 className="mb-3 text-xl font-bold">Delivery Address</h2>
        <p>{order.deliveryAddress?.addressLine}</p>
        <p>
          {order.deliveryAddress?.city}, {order.deliveryAddress?.state} -{" "}
          {order.deliveryAddress?.pincode}
        </p>
      </div>
      {/* Live Delivery Tracking */}
{order.status === 6 && (
  <div className="rounded-xl border p-5">
    <h2 className="mb-4 text-xl font-bold">
      Live Delivery Tracking
    </h2>

    <MapContainer
      center={mapLocations[0] || [22.7196, 75.8577]}
      zoom={13}
      style={{ height: "400px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapUpdater locations={mapLocations} />

      {/* Restaurant Marker */}
      <Marker
        position={[
          Number(order.restaurantLatitude),
          Number(order.restaurantLongitude),
        ]}
      >
        <Popup>Restaurant Pickup Location</Popup>
      </Marker>

      {/* Customer Marker */}
      <Marker
        position={[
          Number(order.deliveryAddress.latitude),
          Number(order.deliveryAddress.longitude),
        ]}
      >
        <Popup>Customer Delivery Location</Popup>
      </Marker>

      {/* Delivery Partner Live Marker */}
      {partnerLocation && (
        <Marker
          position={[
            partnerLocation.latitude,
            partnerLocation.longitude,
          ]}
        >
          <Popup>Delivery Partner Live Location</Popup>
        </Marker>
      )}
    </MapContainer>

    <p className="mt-3 text-sm text-green-600">
      Delivery partner location is updating live.
    </p>
  </div>
)}

      {/* Payment Details */}
      <div className="rounded-xl border p-5">
        <h2 className="mb-3 text-xl font-bold">Payment Details</h2>

        <div className="flex justify-between py-2">
          <span>Payment Method</span>
          <span>
            {paymentMethods[order.payment?.paymentMethod] || "Unknown"}
          </span>
        </div>

        <div className="flex justify-between py-2">
          <span>Payment Status</span>
          <span>{paymentStatuses[order.payment?.status] || "Unknown"}</span>
        </div>
      </div>

      {/* Bill Summary */}
      <div className="rounded-xl border p-5">
        <h2 className="mb-3 text-xl font-bold">Bill Summary</h2>

        <div className="flex justify-between py-2">
          <span>Subtotal</span>
          <span>₹{order.subTotal}</span>
        </div>

        <div className="flex justify-between py-2">
          <span>Delivery Fee</span>
          <span>₹{order.deliveryFee}</span>
        </div>

        <div className="flex justify-between py-2">
          <span>Tax</span>
          <span>₹{order.tax}</span>
        </div>

        <div className="flex justify-between border-t pt-3 text-xl font-bold">
          <span>Total</span>
          <span>₹{order.totalAmount}</span>
        </div>
      </div>

      {(order.status === 0 || order.status === 1) && (
        <button
          onClick={handleCancelOrder}
          disabled={!canCancelOrder}
          className={`w-full rounded-lg py-3 font-semibold text-white ${
            canCancelOrder
              ? "bg-red-600 hover:bg-red-700"
              : "cursor-not-allowed bg-gray-400 opacity-60"
          }`}
        >
          {canCancelOrder ? "Cancel Order" : "Cancellation Time Expired"}
        </button>
      )}

      {order.deliveredAt && (
        <p className="text-sm text-green-600">
          Delivered At: {new Date(order.deliveredAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}

export default OrderDetails;
