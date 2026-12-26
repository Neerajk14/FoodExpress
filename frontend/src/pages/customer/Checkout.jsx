import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { getMyAddresses } from "@/services/addressService";
import { createOrder,getCheckoutConfig, markPaymentSuccess } from "@/services/orderService";
import { useCart } from "@/context/CartContext";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Checkout() {
  const navigate = useNavigate();
  const { cart, emptyCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("0");
const [deliveryFee, setDeliveryFee] = useState(0);

const subTotal = Number(cart?.subTotal || 0);
const tax = Number((subTotal * 0.05).toFixed(2));
const totalAmount = subTotal + deliveryFee + tax;

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
     
        const data = await getMyAddresses();

        setAddresses(data);
   const config = await getCheckoutConfig();
setDeliveryFee(config.deliveryFee);
        const defaultAddress = data.find(
          (address) => address.isDefault
        );

        if (defaultAddress) {
          setSelectedAddress(defaultAddress.id);
        } else if (data.length > 0) {
          setSelectedAddress(data[0].id);
        }
      } catch (error) {
        toast.error("Failed to load addresses");
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }

    if (!cart?.items?.length) {
      toast.error("Your cart is empty");
      return;
    }

    try {
      setPlacingOrder(true);

      const orderData = {
        restaurantId: cart.restaurantId,
        deliveryAddressId: selectedAddress,
         paymentMethod: Number(paymentMethod),
        items: cart.items.map((item) => ({
          foodItemId: item.foodItemId,
          quantity: item.quantity,
        })),
      };

     const response = await createOrder(orderData);
 if (Number(paymentMethod) === 1) {
  await markPaymentSuccess(response.orderId);
}

await emptyCart();

toast.success("Order placed successfully!");

      navigate("/customer/my-orders");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.Message ||
          "Failed to place order"
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return <p className="p-6 text-center">Loading checkout...</p>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <Button
        variant="outline"
        onClick={() => navigate("/customer/cart")}
      >
        ← Back to Cart
      </Button>

      <h1 className="text-3xl font-bold">Checkout</h1>

      <Card>
        <CardHeader>
          <CardTitle>Select Delivery Address</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {addresses.length === 0 ? (
            <div className="space-y-3">
              <p className="text-gray-500">
                No delivery address found.
              </p>

              <Button
                onClick={() => navigate("/customer/addresses")}
              >
                Add Address
              </Button>
            </div>
          ) : (
            addresses.map((address) => (
              <label
                key={address.id}
                className="flex cursor-pointer gap-3 rounded-lg border p-4"
              >
                <input
                  type="radio"
                  name="deliveryAddress"
                  value={address.id}
                  checked={selectedAddress === address.id}
                  onChange={() => setSelectedAddress(address.id)}
                />

                <div>
                  <p className="font-semibold">
                    {address.addressType}
                    {address.isDefault && (
                      <span className="ml-2 text-sm text-green-600">
                        Default
                      </span>
                    )}
                  </p>

                  <p className="text-sm text-gray-600">
                    {address.addressLine}
                  </p>

                  {address.landmark && (
                    <p className="text-sm text-gray-600">
                      Landmark: {address.landmark}
                    </p>
                  )}

                  <p className="text-sm text-gray-600">
                    {address.city}, {address.state} - {address.pincode}
                  </p>
                </div>
              </label>
            ))
          )}

          {addresses.length > 0 && (
            <Button
              variant="outline"
              onClick={() => navigate("/customer/addresses")}
            >
              Manage Addresses
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          {cart?.items?.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-3"
            >
              <span>
                {item.name} × {item.quantity}
              </span>

              <span>₹{item.totalPrice}</span>
            </div>
          ))}

         <div className="space-y-2 border-t pt-3">
  <div className="flex justify-between">
    <span>Subtotal</span>
    <span>₹{subTotal.toFixed(2)}</span>
  </div>

  <div className="flex justify-between">
    <span>Delivery Fee</span>
    <span>₹{deliveryFee.toFixed(2)}</span>
  </div>

  <div className="flex justify-between">
    <span>Tax (5%)</span>
    <span>₹{tax.toFixed(2)}</span>
  </div>

  <div className="flex justify-between border-t pt-3 text-lg font-bold">
    <span>Total Amount</span>
    <span>₹{totalAmount.toFixed(2)}</span>
  </div>
</div>
        </CardContent>
      </Card>
      <Card>
  <CardHeader>
    <CardTitle>Select Payment Method</CardTitle>
  </CardHeader>

  <CardContent className="space-y-3">
    <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
      <input
        type="radio"
        name="paymentMethod"
        value="0"
        checked={paymentMethod === "0"}
        onChange={(e) => setPaymentMethod(e.target.value)}
      />
      <div>
        <p className="font-semibold">Cash on Delivery</p>
        <p className="text-sm text-gray-500">
          Pay when your order arrives.
        </p>
      </div>
    </label>

    <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4">
      <input
        type="radio"
        name="paymentMethod"
        value="1"
        checked={paymentMethod === "1"}
        onChange={(e) => setPaymentMethod(e.target.value)}
      />
      <div>
        <p className="font-semibold">Online Payment</p>
        <p className="text-sm text-gray-500">
          Pay online for your order.
        </p>
      </div>
    </label>
  </CardContent>
</Card>

      <Button
        className="w-full"
        disabled={
          placingOrder ||
          addresses.length === 0 ||
          !cart?.items?.length
        }
        onClick={handlePlaceOrder}
      >
        {placingOrder ? "Placing Order..." : "Place Order"}
      </Button>
    </div>
  );
}

export default Checkout;