import { useEffect, useState } from "react";
import { useParams,useNavigate } from "react-router-dom";
import { MapPin, Loader2, Utensils,ArrowLeft} from "lucide-react";
 import { getRestaurantDetails } from "@/services/restaurantService";
import { getRestaurantMenu } from "@/services/foodItemService";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

function RestaurantDetails() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { isAuthenticated, user } = useAuth();
const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleAddToCart = async (item) => {
    if (!isAuthenticated || user?.role !== "Customer") {
      toast.error("Please login as a customer first.");
      return;
    }

    try {
      await addItem({
        restaurantId: id,
        foodItemId: item.id,
        quantity: 1,
      });

      toast.success(`${item.name} added to cart!`);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.Message ||
          "Unable to add item to cart.",
      );
    }
  };

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const [restaurantData, menuData] = await Promise.all([
          getRestaurantDetails(id),
          getRestaurantMenu(id),
        ]);

        setRestaurant(restaurantData);
        setMenu(menuData.foodItems || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load restaurant details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (loading) return;

    if (window.location.hash === "#menu") {
      setTimeout(() => {
        document.getElementById("menu")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  }, [loading]);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="animate-spin text-orange-500" size={32} />
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="p-8 text-center text-red-600">
        {error || "Restaurant not found"}
      </div>
    );
  }

  const categories = [...new Set(menu.map((item) => item.categoryName))];
  const scrollToCategory = (category) => {
    const element = document.getElementById(`category-${category}`);

    element?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
     <Button
  variant="outline"
  onClick={() => navigate(-1)}
  className="gap-2"
>
  <ArrowLeft size={16} />
  Back to Home
</Button>
      {/* Restaurant Information */}
      <Card className="overflow-hidden">
        {restaurant.imageUrl && (
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="h-64 w-full object-cover"
          />
        )}

        <CardContent className="space-y-3 p-6">
          <h1 className="text-3xl font-bold">{restaurant.name}</h1>

          <p className="text-gray-600">{restaurant.description}</p>

          <div className="flex items-center gap-2 text-gray-500">
            <MapPin size={18} />
            {restaurant.address}, {restaurant.city}, {restaurant.state}
          </div>

          <div>
            {!restaurant.isOpen ? (
              <span className="font-semibold text-red-600">Closed</span>
            ) : !restaurant.acceptingOrders ? (
              <span className="font-semibold text-yellow-600">
                Not Accepting Orders
              </span>
            ) : (
              <span className="font-semibold text-green-600">
                Accepting Orders
              </span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Menu */}
      <section id="menu" className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">
            <Utensils className="mr-2 inline" />
            Restaurant Menu
          </h2>
          <p className="text-sm text-gray-500">
            Explore food items from this restaurant.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category}
              variant="outline"
              onClick={() => scrollToCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>
        {menu.length === 0 ? (
          <p className="rounded-lg bg-white p-8 text-center text-gray-500">
            No food items available.
          </p>
        ) : (
          categories.map((category) => (
            <div
              key={category}
              id={`category-${category}`}
              className="scroll-mt-24 space-y-4"
            >
              <h3 className="border-b pb-2 text-xl font-semibold">
                {category}
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                {menu
                  .filter((item) => item.categoryName === category)
                  .map((item) => (
                    <Card key={item.id}>
                      <CardContent className="flex gap-4 p-4">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-24 w-24 rounded-lg object-cover"
                          />
                        )}

                        <div className="min-w-0 flex-1 space-y-2">
                          <h4 className="font-semibold">{item.name}</h4>

                          <p className="text-sm text-gray-500">
                            {item.description}
                          </p>

                          <p className="font-bold text-orange-600">
                            ₹{item.price}
                          </p>
                          <Button
                            size="sm"
                            disabled={
                              !item.isAvailable ||
                              !restaurant.isOpen ||
                              !restaurant.acceptingOrders
                            }
                            onClick={() => handleAddToCart(item)}
                          >
                            Add to Cart
                          </Button>

                          <div className="flex flex-wrap gap-2">
                            {item.isVegetarian && (
                              <span className="text-xs text-green-600">
                                Vegetarian
                              </span>
                            )}

                            <span
                              className={
                                item.isAvailable
                                  ? "text-xs text-green-600"
                                  : "text-xs text-red-600"
                              }
                            >
                              {item.isAvailable
                                ? "Available"
                                : "Currently Unavailable"}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default RestaurantDetails;
