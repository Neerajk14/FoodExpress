import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  deleteFoodItem,
  getMyFoodItems,
  toggleFoodAvailability,
} from "@/services/foodItemService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

function MyFoodItems() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      const data = await getMyFoodItems();
      setItems(data);
    } catch (error) {
      toast.error("Failed to load food items");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (id) => {
    try {
      await toggleFoodAvailability(id);
      toast.success("Availability updated successfully!");
      await fetchItems();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.Message ||
          "Failed to update availability",
      );
    }
  };
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this food item?",
    );

    if (!confirmed) return;

    try {
      await deleteFoodItem(id);

      toast.success("Food item deleted successfully!");

      await fetchItems();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.Message ||
          "Failed to delete food item",
      );
    }
  };
  useEffect(() => {
    fetchItems();
  }, []);

  if (loading) {
    return <p className="p-6 text-center">Loading food items...</p>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <Button variant="outline" onClick={() => navigate("/restaurant")}>
        ← Back to Dashboard
      </Button>{" "}
      <br />
      <br />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Food Items</h1>
          <p className="text-gray-500">Manage your restaurant menu.</p>
        </div>

        <Button onClick={() => navigate("/restaurant/add-food")}>
          Add Food
        </Button>
      </div>
      {items.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-500">
            No food items found. Add your first food item.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader>
                <CardTitle>{item.name}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-40 w-full rounded-lg object-cover"
                  />
                )}

                <p className="text-sm text-gray-500">{item.description}</p>

                <p className="font-semibold">₹{item.price}</p>

                <p className="text-sm">Category: {item.categoryName}</p>

                <Button
                  className={
                    item.isAvailable
                      ? "font-medium text-green-600"
                      : "font-medium text-red-600"
                  }
                  onClick={() => handleToggleAvailability(item.id)}
                >
                  {item.isAvailable ? "Available" : "Unavailable"}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    navigate(`/restaurant/food-items/edit/${item.id}`)
                  }
                >
                  Edit Food Item
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete Food Item
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyFoodItems;
