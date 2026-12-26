
import { useEffect, useState } from "react";
import {
  getPendingRestaurants,
  getPendingDeliveryPartners,
  approveRestaurant,
  verifyDeliveryPartner
} from "@/services/adminService";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Store, Users, Clock } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";

function AdminDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approvingId, setApprovingId] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

const handleVerifyPartner = async (id) => {
  try {
    setVerifyingId(id);

    await verifyDeliveryPartner(id);

    setPartners((prev) =>
      prev.filter((partner) => partner.id !== id)
    );

    toast.success("Delivery partner verified successfully");
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Verification failed"
    );
  } finally {
    setVerifyingId(null);
  }
};
const handleApproveRestaurant = async (id) => {
  try {
    setApprovingId(id);

    await approveRestaurant(id);

    setRestaurants((prev) =>
      prev.filter((restaurant) => restaurant.id !== id)
    );

    toast.success("Restaurant approved successfully");
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Failed to approve restaurant"
    );
  } finally {
    setApprovingId(null);
  }
};

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [restaurantData, partnerData] = await Promise.all([
          getPendingRestaurants(),
          getPendingDeliveryPartners(),
        ]);

        setRestaurants(restaurantData);
        setPartners(partnerData);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-500">
          Manage your food delivery platform
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Restaurants</p>
              <h2 className="text-3xl font-bold">{restaurants.length}</h2>
            </div>
            <Store className="text-orange-500" size={35} />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Pending Delivery Partners
              </p>
              <h2 className="text-3xl font-bold">{partners.length}</h2>
            </div>
            <Users className="text-blue-500" size={35} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock size={20} />
            Pending Approvals
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex justify-between items-center border-b pb-3">
            <span>Restaurants awaiting approval</span>
            <span className="font-semibold">{restaurants.length}</span>
          </div>

          <div className="flex justify-between items-center">
            <span>Delivery partners awaiting verification</span>
            <span className="font-semibold">{partners.length}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
  <CardHeader>
    <CardTitle>Pending Restaurants</CardTitle>
  </CardHeader>

  <CardContent>
    {restaurants.length === 0 ? (
      <p className="text-gray-500">No pending restaurants.</p>
    ) : (
      <div className="space-y-4">
        {restaurants.map((restaurant) => (
          <div
            key={restaurant.id}
            className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-4"
          >
            <div>
              <h3 className="font-semibold">{restaurant.name}</h3>
              <p className="text-sm text-gray-500">
                {restaurant.ownerName} · {restaurant.ownerEmail}
              </p>
              <p className="text-sm text-gray-500">
                {restaurant.city}, {restaurant.state}
              </p>
              <p className="text-sm">{restaurant.phone}</p>
            </div>

            <Button
              disabled={approvingId === restaurant.id}
              onClick={() => handleApproveRestaurant(restaurant.id)}
            >
              {approvingId === restaurant.id
                ? "Approving..."
                : "Approve"}
            </Button>
          </div>
        ))}
      </div>
    )}
  </CardContent>
</Card>
<Card>
  <CardHeader>
    <CardTitle>Pending Delivery Partners</CardTitle>
  </CardHeader>

  <CardContent>
    {partners.length === 0 ? (
      <p className="text-gray-500">
        No pending delivery partners.
      </p>
    ) : (
      <div className="space-y-4">
        {partners.map((partner) => (
          <div
            key={partner.id}
            className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-4"
          >
            <div>
              <h3 className="font-semibold">{partner.name}</h3>

              <p className="text-sm text-gray-500">
                {partner.email}
              </p>

              <p className="text-sm text-gray-500">
                {partner.phone}
              </p>

              <p className="text-sm">
                Vehicle: {partner.vehicleType} - {partner.vehicleNumber}
              </p>
            </div>

            <Button
              disabled={verifyingId === partner.id}
              onClick={() => handleVerifyPartner(partner.id)}
            >
              {verifyingId === partner.id
                ? "Verifying..."
                : "Verify"}
            </Button>
          </div>
        ))}
      </div>
    )}
  </CardContent>
</Card>
    </div>
  );
}

export default AdminDashboard;
