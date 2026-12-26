import { useCart } from "@/context/CartContext";
import { useNavigate } from "react-router-dom";

function Cart() {
    const navigate = useNavigate();
  const { cart, loading, updateItem, removeItem, emptyCart } = useCart();

  if (loading) {
    return <div className="p-8 text-center">Loading cart...</div>;
  }

  if (!cart || !cart.items?.length) {
    return (
      <div className="p-10 text-center">
        <h2 className="text-2xl font-bold">Your Cart is Empty</h2>
        <p className="mt-2 text-gray-500">
          Add some delicious food to your cart.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Cart</h1>

        <button
          onClick={emptyCart}
          className="text-red-600 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <h2 className="text-lg font-semibold">
        {cart.restaurantName}
      </h2>

      {cart.items.map((item) => (
        <div
          key={item.cartItemId}
          className="flex items-center gap-4 rounded-xl border p-4"
        >
          {item.imageUrl && (
            <img
              src={item.imageUrl}
              alt={item.foodName}
              className="h-20 w-20 rounded-lg object-cover"
            />
          )}

          <div className="flex-1">
            <h3 className="font-semibold">{item.foodName}</h3>
            <p className="text-orange-600">₹{item.price}</p>
            <p className="font-semibold">
              ₹{item.totalPrice}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              disabled={item.quantity <= 1}
              onClick={() =>
                updateItem(item.cartItemId, item.quantity - 1)
              }
              className="rounded border px-3 py-1"
            >
              -
            </button>

            <span>{item.quantity}</span>

            <button
              onClick={() =>
                updateItem(item.cartItemId, item.quantity + 1)
              }
              className="rounded border px-3 py-1"
            >
              +
            </button>
          </div>

          <button
            onClick={() => removeItem(item.cartItemId)}
            className="text-red-600 hover:underline"
          >
            Remove
          </button>
        </div>
      ))}
<div className="rounded-xl border p-5 space-y-4">
  <div className="flex justify-between text-xl font-bold">
    <span>Subtotal</span>
    <span>
      ₹{Number(cart.subTotal || 0).toFixed(2)}
    </span>
  </div>

  <button
    onClick={() => navigate("/customer/checkout")}
    className="w-full rounded-lg bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600"
  >
    Proceed to Checkout
  </button>
</div>
      
    </div>
  );
}

export default Cart;