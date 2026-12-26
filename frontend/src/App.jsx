import { Route, Routes } from "react-router-dom";
import "./App.css";
import Login from "./pages/auth/Login";
import Home from "./pages/Home";
import Register from "./pages/auth/Register";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./routes/ProtectedRoute";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CustomerLayout from "./components/layout/CustomerLayout";
import Restaurants from "./pages/customer/Restaurants";
import RestaurantDetails from "./pages/customer/RestaurantDetails";
import Cart from "./pages/customer/Cart";
import ManageCategories from "./pages/restaurant/ManageCategories";
import AddFoodItem from "./pages/restaurant/AddFoodItem";
import RestaurantDashboard from "./pages/restaurant/RestaurantDashboard";
import RestaurantLayout from "./components/layout/RestaurantLayout";
import MyFoodItems from "./pages/restaurant/MyFoodItems";
import EditFoodItem from "./pages/restaurant/EditFoodItem";
import Checkout from "./pages/customer/Checkout";
import Orders from "./pages/customer/Order";
import OrderDetails from "./pages/customer/OrderDetails";
import IncomingOrders from "./pages/restaurant/IncomingOrders";
import RestaurantOrderDetails from "./pages/restaurant/RestaurantOrderDetails";
import DeliveryDashboard from "./pages/delivery/DeliveryDashboard";
import AvailableRequests from "./pages/delivery/AvailableRequests";
import MyActiveDeliveries from "./pages/delivery/MyActiveDeliveries";
import DeliveryHistory from "./pages/delivery/DeliveryHistory";
import DeliveryLayout from "./components/layout/DeliveryLayout";
import PublicLayout from "./components/layout/PublicLayout";
import Addresses from "./pages/customer/Addresses";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLayout from "./components/layout/AdminLayout";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
function App() {
  return (
    <div className="min-h-screen flex flex-col">
   
 <Navbar/>

    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      {/* public route layout */}
      <Route element={<PublicLayout />}>
        <Route
          path="/customer/restaurants/:id"
          element={<RestaurantDetails />}
        />
      </Route>
      {/* Customer Routes */}
      <Route element={<ProtectedRoute allowedRoles={["Customer"]} />}>
        <Route element={<CustomerLayout />}>
          <Route path="/customer" element={<CustomerDashboard />} />
          <Route path="/customer/restaurants" element={<Restaurants />} />
          <Route path="/customer/cart" element={<Cart />} />
          <Route path="/customer/checkout" element={<Checkout />} />
          <Route path="/customer/my-orders" element={<Orders />} />
          <Route path="/customer/orders/:id" element={<OrderDetails />} />
          <Route path="/customer/addresses" element={<Addresses/>} />

          <Route path="/customer/wishlist" element={<h1>My Wishlist</h1>} />

          <Route path="/customer/profile" element={<h1>My Profile</h1>} />
        </Route>
      </Route>
      {/* Restaurant Routes */}
      <Route element={<ProtectedRoute allowedRoles={["RestaurantOwner"]} />}>
        <Route element={<RestaurantLayout />}>
          <Route path="/restaurant" element={<RestaurantDashboard />} />
          <Route path="/restaurant/categories" element={<ManageCategories />} />
          <Route path="/restaurant/add-food" element={<AddFoodItem />} />
          <Route path="/restaurant/food-items" element={<MyFoodItems />} />
          <Route
            path="/restaurant/food-items/edit/:id"
            element={<EditFoodItem />}
          />
          <Route path="/restaurant/orders" element={<IncomingOrders />} />
          <Route
            path="/restaurant/orders/:id"
            element={<RestaurantOrderDetails />}
          />
        </Route>
      </Route>

      {/* Delivery Routes */}

      <Route element={<ProtectedRoute allowedRoles={["DeliveryPartner"]} />}>
        <Route element={<DeliveryLayout />}>
          <Route path="/delivery" element={<DeliveryDashboard />} />
          <Route path="/delivery/requests" element={<AvailableRequests />} />
          <Route
            path="/delivery/my-deliveries"
            element={<MyActiveDeliveries />}
          />
          <Route path="/delivery/history" element={<DeliveryHistory />} />
        </Route>
      </Route>
      {/* Admin Routes */}
     <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
      <Route element={<AdminLayout />}>
       <Route path="/admin" element={<AdminDashboard />} />
      </Route>
        </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
      <Footer />
</div>
  );
}

export default App;
