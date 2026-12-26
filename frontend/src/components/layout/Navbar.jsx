
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  UtensilsCrossed,
  LogOut,
  User,
  ShoppingCart,
  LayoutDashboard,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components/ui/button";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const dashboardRoutes = {
    Customer: "/customer",
    RestaurantOwner: "/restaurant",
    DeliveryPartner: "/delivery",
    Admin: "/admin",
  };

  const dashboardPath = dashboardRoutes[user?.role];

  const isDashboardPage =
    dashboardPath && location.pathname === dashboardPath;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="w-full border-b bg-white px-4 py-3 shadow-sm sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2"
        >
          <UtensilsCrossed className="text-orange-500" size={26} />
          <span className="text-xl font-bold text-orange-600">
            FoodExpress
          </span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-4 md:flex">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2">
                <User size={20} className="text-gray-500" />
                <div>
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
                </div>
              </div>

              {!isDashboardPage && dashboardPath && (
                <Link
                  to={dashboardPath}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-orange-50 hover:text-orange-600"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>
              )}

              {user?.role === "Customer" && (
                <Link
                  to="/customer/cart"
                  className="relative flex items-center gap-2 rounded-lg p-2 hover:bg-orange-50"
                >
                  <ShoppingCart size={23} className="text-orange-600" />
                  {cartCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs text-white">
                      {cartCount}
                    </span>
                  )}
                  <span className="text-sm font-medium">Cart</span>
                </Link>
              )}

              <Button variant="outline" onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button className="bg-orange-500 hover:bg-orange-600" asChild>
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-3 md:hidden">
          {isAuthenticated && user?.role === "Customer" && (
            <Link to="/customer/cart" className="relative p-2">
              <ShoppingCart size={23} className="text-orange-600" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 hover:bg-gray-100"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="mt-4 flex flex-col gap-3 border-t pt-4 md:hidden">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 border-b pb-3">
                <User className="text-gray-500" size={22} />
                <div>
                  <p className="font-semibold">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.role}</p>
                </div>
              </div>

              {!isDashboardPage && dashboardPath && (
                <Link
                  to={dashboardPath}
                  onClick={closeMenu}
                  className="flex items-center gap-2 rounded-lg p-2 hover:bg-orange-50"
                >
                  <LayoutDashboard size={19} />
                  Dashboard
                </Link>
              )}

              {user?.role === "Customer" && (
                <Link
                  to="/customer/cart"
                  onClick={closeMenu}
                  className="flex items-center gap-2 rounded-lg p-2 hover:bg-orange-50"
                >
                  <ShoppingCart size={19} />
                  Cart
                </Link>
              )}

              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full justify-start"
              >
                <LogOut size={16} />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>
                Login
              </Link>
              <Link to="/register" onClick={closeMenu}>
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
