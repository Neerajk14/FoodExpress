import { useEffect, useState } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { searchRestaurants } from "@/services/restaurantService";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [totalRestaurants, setTotalRestaurants] = useState(0);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const navigate = useNavigate();
  const fetchRestaurants = async (searchName, currentPage = 1) => {
    try {
      setLoading(true);
      setError("");

      const data = await searchRestaurants({
        name: searchName,
        page: currentPage,
        pageSize: 10,
      });

      setRestaurants(data.restaurants || []);
      setTotalRestaurants(data.totalRestaurants || 0);
      setTotalPages(data.totalPages || 0);
      setPage(data.page || currentPage);
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        typeof responseData === "string"
          ? responseData
          : responseData?.message || "Unable to load restaurants.",
      );

      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants("", 1);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();

    if (!search.trim()) {
      setError("Please enter restaurant name or city.");
      return;
    }

    fetchRestaurants(search.trim(), 1);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Explore Restaurants</h1>

        <p className="mt-2 text-gray-500">
          Find restaurants that are currently accepting orders.
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-6 flex max-w-xl gap-2">
        <Input
          placeholder="Search by restaurant name or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <Button
          type="submit"
          disabled={loading}
          className="bg-orange-500 hover:bg-orange-600"
        >
          <Search size={18} />
          Search
        </Button>
      </form>

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {!loading && (
        <p className="mb-5 text-sm text-gray-500">
          {totalRestaurants} restaurants found
        </p>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="animate-spin text-orange-500" size={32} />
        </div>
      ) : restaurants.length === 0 ? (
        <p className="py-10 text-center text-gray-500">No restaurants found.</p>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
              <Card key={restaurant.id} className="overflow-hidden cursor-pointer transition hover:-translate-y-1 hover:shadow-lg" onClick={() =>
  navigate(`/customer/restaurants/${restaurant.id}`)
}  >
                {restaurant.imageUrl ? (
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.name}
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-orange-100 text-5xl">
                    🍽️
                  </div>
                )}

                <CardContent className="p-5">
                  <h2 className="text-lg font-bold">{restaurant.name}</h2>
                  <div className="mt-2">
                    {!restaurant.isOpen ? (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        Closed
                      </span>
                    ) : !restaurant.acceptingOrders ? (
                      <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                        Not Accepting Orders
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Accepting Orders
                      </span>
                    )}
                  </div>
                  <Button
                    className="mt-4 w-full bg-orange-500 hover:bg-orange-600 cursor-pointer "
                    disabled={!restaurant.isOpen || !restaurant.acceptingOrders}
                    onClick={(e) => {
                         e.stopPropagation();
                      navigate(`/customer/restaurants/${restaurant.id}#menu`);
                    }}
                  >
                    {!restaurant.isOpen
                      ? "Restaurant Closed"
                      : !restaurant.acceptingOrders
                        ? "Not Accepting Orders"
                        : "View Menu"}
                  </Button>
                  <p className="mt-2 text-sm text-gray-500">
                    {restaurant.description}
                  </p>

                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                    <MapPin size={16} />
                    {restaurant.address}, {restaurant.city}, {restaurant.state}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              disabled={page <= 1 || loading}
              onClick={() => fetchRestaurants(search.trim(), page - 1)}
            >
              Previous
            </Button>

            <span className="text-sm">
              Page {page} of {totalPages}
            </span>

            <Button
              variant="outline"
              disabled={page >= totalPages || loading}
              onClick={() => fetchRestaurants(search.trim(), page + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default Restaurants;
