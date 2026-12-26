
import {
  ShoppingBag,
  MapPin,
  Heart,
  Clock,
  ArrowRight,
} from "lucide-react";

 
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

function CustomerDashboard() {
    const navigate = useNavigate();
  const stats = [
    {
      title: "Total Orders",
      value: "0",
      icon: ShoppingBag,
    },
    {
      title: "Saved Addresses",
      value: "0",
      icon: MapPin,
    },
    {
      title: "Wishlist",
      value: "0",
      icon: Heart,
    },
    {
      title: "Active Orders",
      value: "0",
      icon: Clock,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
 
      <main className="mx-auto max-w-7xl p-6">

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Customer Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your orders, addresses and favourite food.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card key={stat.title}>
                <CardContent className="flex items-center justify-between p-6">
                  <div>
                    <p className="text-sm text-gray-500">
                      {stat.title}
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      {stat.value}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-orange-100 p-3">
                    <Icon className="text-orange-600" size={24} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="mt-10">
          <h2 className="mb-5 text-xl font-bold">
            Quick Actions
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <Card>
              <CardHeader>
                <CardTitle>Explore Restaurants</CardTitle>
              </CardHeader>

              <CardContent>
                <p className="mb-4 text-sm text-gray-500">
                  Discover restaurants near you.
                </p>

                <Button className="bg-orange-500 hover:bg-orange-600"  onClick={() => navigate("/customer/restaurants")}>
                  Explore <ArrowRight size={16} />
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Orders</CardTitle>
              </CardHeader>

              <CardContent>
                <p className="mb-4 text-sm text-gray-500">
                  View your order history and track orders.
                </p>

                <Button variant="outline">
                  View Orders <ArrowRight size={16} />
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My Addresses</CardTitle>
              </CardHeader>

              <CardContent>
                <p className="mb-4 text-sm text-gray-500">
                  Manage your delivery addresses.
                </p>

                <Button variant="outline">
                  Manage Addresses <ArrowRight size={16} />
                </Button>
              </CardContent>
            </Card>

          </div>
        </div>

        {/* Recent Orders */}
        <div className="mt-10">
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="py-10 text-center">
                <ShoppingBag
                  size={40}
                  className="mx-auto text-gray-300"
                />

                <p className="mt-3 font-medium">
                  No orders yet
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  Your recent orders will appear here.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

      </main>
    </div>
  );
}

export default CustomerDashboard;
