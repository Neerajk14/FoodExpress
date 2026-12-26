
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Store,
  ShoppingBag,
  MapPin,
  Heart,
  UserRound,
} from "lucide-react";

const menuItems = [
  {
    title: "Dashboard",
    path: "/customer",
    icon: LayoutDashboard,
  },
  {
    title: "Explore Restaurants",
    path: "/customer/restaurants",
    icon: Store,
  },
  {
    title: "My Orders",
    path: "/customer/my-orders",
    icon: ShoppingBag,
  },
  {
    title: "My Addresses",
    path: "/customer/addresses",
    icon: MapPin,
  },
  {
    title: "Wishlist",
    path: "/customer/wishlist",
    icon: Heart,
  },
  {
    title: "My Profile",
    path: "/customer/profile",
    icon: UserRound,
  },
];

function CustomerSidebar() {
  return (
    <aside className="w-64 min-h-screen border-r bg-white p-4">
      <h2 className="mb-6 px-3 text-lg font-bold">
        Customer Menu
      </h2>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/customer"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-orange-500 text-white"
                    : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                }`
              }
            >
              <Icon size={20} />
              {item.title}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default CustomerSidebar;
