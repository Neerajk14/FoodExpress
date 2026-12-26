import Navbar from "@/components/layout/Navbar";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { getActiveCategories } from "@/services/foodCategoryService";
import { searchRestaurants } from "@/services/restaurantService";
import { useNavigate } from "react-router-dom";
import { getAvailableFoods } from "@/services/foodItemService";

function Home() {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [foods, setFoods] = useState([]);
const [loadingFoods, setLoadingFoods] = useState(true);
  const navigate = useNavigate();

  const handleSearch = async () => {
    try {
      setLoadingRestaurants(true);

      const data = await searchRestaurants({
        name: searchTerm.trim(),
        page: 1,
        pageSize: 10,
      });

      setRestaurants(data.restaurants || []);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoadingRestaurants(false);
    }
  };

const handleResetSearch = async () => {
  try {
    setLoadingRestaurants(true);

    const data = await searchRestaurants({
      page: 1,
      pageSize: 10,
    });

    setRestaurants(data.restaurants || []);
  } catch (error) {
    console.error("Failed to reset search:", error);
  } finally {
    setLoadingRestaurants(false);
  }
};

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getActiveCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await searchRestaurants({});
        setRestaurants(data.restaurants || []);
      } catch (error) {
        console.error("Failed to fetch restaurants:", error);
      } finally {
        setLoadingRestaurants(false);
      }
    };

    fetchRestaurants();
  }, []);
  useEffect(() => {
  const fetchFoods = async () => {
    try {
      const data = await getAvailableFoods();
      setFoods(data.foodItems || []);
    } catch (error) {
      console.error("Failed to fetch foods:", error);
    } finally {
      setLoadingFoods(false);
    }
  };

  fetchFoods();
}, []);
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-orange-50 px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="mb-4 font-semibold text-orange-600">
              GOOD FOOD, GOOD MOOD
            </p>

            <h1 className="text-4xl font-extrabold leading-tight text-gray-900 md:text-6xl">
              Delicious food,
              <span className="text-orange-500"> delivered </span>
              to your doorstep.
            </h1>

            <p className="mt-5 text-lg text-gray-600">
              Discover the best restaurants and enjoy your favourite food
              anytime, anywhere.
            </p>

            {/* Search Bar */}
            <div className="mt-8 flex flex-col gap-3 rounded-xl bg-white p-3 shadow-md sm:flex-row">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearch();
                }}
                className="flex flex-1 items-center gap-3 px-3"
              >
                <Search className="text-orange-500" />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search food or restaurants..."
                  className="w-full py-3 outline-none"
                />
              </form>

              <button
                className="rounded-lg bg-orange-500 px-8 py-3 font-semibold text-white hover:bg-orange-600"
                type="submit"
              >
                Search
              </button>
            </div>

            <p className="mt-4 text-sm text-gray-500">
              Explore restaurants and menus without signing in.
            </p>
          </div>
        </div>
      </section>
      {/* Food Categories */}
      <section className="px-6 py-12 md:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            Explore Categories
          </h2>

          {loadingCategories ? (
            <p className="text-gray-500">Loading categories...</p>
          ) : categories.length === 0 ? (
            <p className="text-gray-500">No categories available.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="rounded-xl border bg-white p-4 text-center shadow-sm transition hover:shadow-md"
                >
                  <h3 className="font-semibold text-gray-800">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {category.restaurantName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      {/* All Available Foods */}
<section className="px-6 py-12 md:px-12">
  <div className="mx-auto max-w-7xl">
    <h2 className="mb-6 text-2xl font-bold text-gray-900">
      All Available Foods
    </h2>

    {loadingFoods ? (
      <p className="text-gray-500">Loading foods...</p>
    ) : foods.length === 0 ? (
      <p className="text-gray-500">No food items available.</p>
    ) : (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {foods.map((food) => (
          <div
            key={food.id}
            className="overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md"
          >
            <div className="h-48 w-full overflow-hidden bg-gray-100">
    <img
      src={food.imageUrl || "/food-placeholder.png"}
      alt={food.name}
      className="h-full w-full object-cover"
    />
  </div>
            <div className="p-5">
              <h3 className="text-lg font-bold text-gray-900">
                {food.name}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {food.restaurantName}
              </p>

              <p className="mt-2 font-semibold text-orange-600">
                ₹{food.price}
              </p>

              <span
                className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                  food.isVegetarian
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {food.isVegetarian ? "Veg" : "Non-Veg"}
              </span>

              <button
                onClick={() =>
                  navigate(`/customer/restaurants/${food.restaurantId}`)
                }
                className="mt-4 w-full rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
              >
                View Restaurant
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</section>
      {/* Restaurants */}
      <section className="bg-gray-50 px-6 py-12 md:px-12">
        <div className="mx-auto max-w-7xl">
         <h2 className="mb-6 text-2xl font-bold text-gray-900">
  {searchTerm.trim() ? "Search Results" : "Popular Restaurants"}
</h2>
          {searchTerm.trim() && (
  <button
    onClick={() => {
      setSearchTerm("");
      handleResetSearch();
    }}
    className="mb-4 text-sm font-semibold text-orange-600 hover:text-orange-700"
  >
    Clear Search ✕
  </button>
)}
          {loadingRestaurants ? (
            <p className="text-gray-500">Loading restaurants...</p>
          ) : restaurants.length === 0 ? (
            <p className="text-gray-500">No restaurants available.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((restaurant) => (
                <div
                  key={restaurant.id}
                  className="overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md"
                >
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900">
                      {restaurant.name}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {restaurant.description || "Explore our delicious menu."}
                    </p>

                    <p className="mt-2 text-sm text-gray-600">
                      {restaurant.isOpen ? "Open" : "Closed"}
                    </p>
                    <button
                      onClick={() =>
                        navigate(`/customer/restaurants/${restaurant.id}`)
                      }
                      className="mt-4 w-full rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
                    >
                      View Menu
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;
