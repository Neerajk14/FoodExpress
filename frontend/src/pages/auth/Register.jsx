
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  registerCustomer,
  registerRestaurantOwner,
  registerDeliveryPartner,
} from "@/services/authService";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("Customer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    restaurantName: "",
    description: "",
    restaurantPhone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    vehicleType: "",
    vehicleNumber: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      let response;

      if (role === "Customer") {
        response = await registerCustomer(formData);
      } else if (role === "RestaurantOwner") {
        response = await registerRestaurantOwner(formData);
      } else {
        response = await registerDeliveryPartner(formData);
      }

      navigate("/login", {
        replace: true,
        state: {
          message: response.message || "Registration successful. Please login.",
        },
      });
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.message || data?.error || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "name", label: "Full Name", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "phone", label: "Phone", type: "tel" },
    { name: "password", label: "Password", type: "password" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50 p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">
            Create Account
          </CardTitle>
          <CardDescription>
            Register to get started.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="space-y-2">
              <Label>Register As</Label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-md border bg-background p-2"
              >
                <option value="Customer">Customer</option>
                <option value="RestaurantOwner">Restaurant Owner</option>
                <option value="DeliveryPartner">Delivery Partner</option>
              </select>
            </div>

            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required
                />
              </div>
            ))}

            {role === "RestaurantOwner" && (
              <>
                {[
                  ["restaurantName", "Restaurant Name"],
                  ["description", "Description"],
                  ["restaurantPhone", "Restaurant Phone"],
                  ["address", "Address"],
                  ["city", "City"],
                  ["state", "State"],
                  ["pincode", "Pincode"],
                ].map(([name, label]) => (
                  <div key={name} className="space-y-2">
                    <Label htmlFor={name}>{label}</Label>
                    <Input
                      id={name}
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      required
                    />
                  </div>
                ))}
              </>
            )}

            {role === "DeliveryPartner" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="vehicleType">Vehicle Type</Label>
                  <Input
                    id="vehicleType"
                    name="vehicleType"
                    value={formData.vehicleType}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                  <Input
                    id="vehicleNumber"
                    name="vehicleNumber"
                    value={formData.vehicleNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600"
            >
              {loading ? "Registering..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-orange-600 font-semibold">
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default Register;
