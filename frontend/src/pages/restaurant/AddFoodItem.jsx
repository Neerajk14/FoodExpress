
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { createFoodItem } from "@/services/foodItemService";
import { getMyCategories } from "@/services/foodCategoryService";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function AddFoodItem() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingCategories, setFetchingCategories] = useState(true);

  const [form, setForm] = useState({
    categoryId: "",
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    isVegetarian: false,
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getMyCategories();
        setCategories(data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load categories"
        );
      } finally {
        setFetchingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.categoryId) {
      toast.error("Please select a category");
      return;
    }

    if (Number(form.price) <= 0) {
      toast.error("Price must be greater than zero");
      return;
    }

    try {
      setLoading(true);

      await createFoodItem({
        categoryId: form.categoryId,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        imageUrl: form.imageUrl.trim(),
        isVegetarian: form.isVegetarian,
      });

      toast.success("Food item added successfully!");
     
      setForm({
        categoryId: "",
        name: "",
        description: "",
        price: "",
        imageUrl: "",
        isVegetarian: false,
      });

    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.response?.data?.Message ||
        "Failed to add food item"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
        <Button
  type="button"
  variant="outline"
  onClick={() => navigate("/restaurant")}
>
  ← Back to Dashboard
</Button>
<br /><br />
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Add Food Item</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Category
              </label>

              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
                disabled={fetchingCategories || categories.length === 0}
                className="w-full rounded-lg border p-3"
              >
                <option value="">
                  {fetchingCategories
                    ? "Loading categories..."
                    : "Select Category"}
                </option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {!fetchingCategories && categories.length === 0 && (
                <p className="mt-2 text-sm text-red-500">
                  No categories found. Please create a category first.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Food Name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter food name"
                required
                maxLength={100}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter food description"
                required
                rows={3}
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Price (₹)
              </label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="0.01"
                step="0.01"
                required
                className="w-full rounded-lg border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Image URL
              </label>

              <input
                type="url"
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/food.jpg"
                className="w-full rounded-lg border p-3"
              />
            </div>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="isVegetarian"
                checked={form.isVegetarian}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <span className="text-sm font-medium">
                Vegetarian Food
              </span>
            </label>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={loading || fetchingCategories || categories.length === 0}
                className="bg-orange-500 hover:bg-orange-600"
              >
                {loading ? "Adding..." : "Add Food Item"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/restaurant")}
              >
                Cancel
              </Button>
            </div>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default AddFoodItem;
