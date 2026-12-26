import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useEffect,useState } from "react";
import { getMyRestaurant,toggleAcceptingOrders,toggleRestaurantOpen } from "@/services/restaurantService";

function RestaurantDashboard() {
  const navigate = useNavigate();
const [restaurant, setRestaurant] = useState(null);
const [loading, setLoading] = useState(true);
const [updating, setUpdating] = useState(false);

useEffect(() => {
  const fetchMyRestaurant = async () => {
    try {
      const data = await getMyRestaurant();
      setRestaurant(data);
    } catch (error) {
      console.error("Failed to fetch restaurant:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchMyRestaurant();
}, []);

const handleToggleRestaurant = async () => {
  try {
    setUpdating(true);

    const data = await toggleRestaurantOpen();

    setRestaurant((prev) => ({
      ...prev,
      isOpen: data.isOpen,
      acceptingOrders: data.acceptingOrders,
    }));
  } catch (error) {
    console.error("Failed to toggle restaurant:", error);
  } finally {
    setUpdating(false);
  }
};

const handleToggleOrders = async () => {
  try {
    setUpdating(true);

    const data = await toggleAcceptingOrders();

    setRestaurant((prev) => ({
      ...prev,
      acceptingOrders: data.acceptingOrders,
    }));
  } catch (error) {
    console.error("Failed to toggle orders:", error);
  } finally {
    setUpdating(false);
  }
};
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">Restaurant Dashboard</h1>
        {loading ? (
  <p className="text-gray-500">Loading restaurant status...</p>
) : restaurant ? (
  <Card>
    <CardHeader>
      <CardTitle>Restaurant Availability</CardTitle>
    </CardHeader>

    <CardContent className="space-y-5">
      {/* Restaurant Open / Close */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Restaurant Status</h3>
          <p className="text-sm text-gray-500">
            {restaurant.isOpen
              ? "Your restaurant is currently open."
              : "Your restaurant is currently closed."}
          </p>
        </div>

        <Button
          disabled={updating || !restaurant.isApproved}
          onClick={handleToggleRestaurant}
          className={
            restaurant.isOpen
              ? "bg-red-500 hover:bg-red-600"
              : "bg-green-600 hover:bg-green-700"
          }
        >
          {updating
            ? "Updating..."
            : restaurant.isOpen
              ? "Close Restaurant"
              : "Open Restaurant"}
        </Button>
      </div>

      <div className="border-t pt-5" />

      {/* Accept Orders */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Order Availability</h3>
          <p className="text-sm text-gray-500">
            {restaurant.acceptingOrders
              ? "Currently accepting orders."
              : "Currently not accepting orders."}
          </p>
        </div>

        <Button
          disabled={
            updating ||
            !restaurant.isApproved ||
            !restaurant.isOpen
          }
          onClick={handleToggleOrders}
          variant="outline"
        >
          {updating
            ? "Updating..."
            : restaurant.acceptingOrders
              ? "Stop Orders"
              : "Accept Orders"}
        </Button>
      </div>

      {!restaurant.isApproved && (
        <p className="text-sm text-red-500">
          Your restaurant is waiting for admin approval.
        </p>
      )}
    </CardContent>
  </Card>
) : (
  <p className="text-red-500">Restaurant not found.</p>
)}
        <p className="mt-2 text-gray-500">
          Manage your restaurant menu and food items.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Manage Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-gray-500">
              Create and manage food categories.
            </p>
            <Button onClick={() => navigate("/restaurant/categories")}>
              Manage Categories
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Food Item</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-gray-500">
              Add new food items to your restaurant menu.
            </p>
            <Button onClick={() => navigate("/restaurant/add-food")}>
              Add Food
            </Button>
          </CardContent>
        </Card>
        <Card>
  <CardHeader>
    <CardTitle>My Food Items</CardTitle>
  </CardHeader>

  <CardContent>
    <p className="mb-4 text-sm text-gray-500">
      View and manage all your restaurant food items.
    </p>

    <Button onClick={() => navigate("/restaurant/food-items")}>
      View Food Items
    </Button>
  </CardContent>
</Card>
<Card>
  <CardHeader>
    <CardTitle>Incoming Orders</CardTitle>
  </CardHeader>

  <CardContent>
    <p className="mb-4 text-sm text-gray-500">
      View and manage all customer orders, accept or reject incoming orders.
    </p>

    <Button onClick={() => navigate("/restaurant/orders")}>
      View Orders
    </Button>
  </CardContent>
</Card>
      </div>
    </div>
  );
}

export default RestaurantDashboard;