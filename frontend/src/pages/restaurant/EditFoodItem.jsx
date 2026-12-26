import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import {
  getMyFoodItems,
  updateFoodItem,
} from "@/services/foodItemService";

import { getMyCategories } from "@/services/foodCategoryService";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function EditFoodItem() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    categoryId: "",
    name: "",
    description: "",
    price: "",
    imageUrl: "",
    isVegetarian: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [items, categoryData] = await Promise.all([
          getMyFoodItems(),
          getMyCategories(),
        ]);

        const item = items.find(
          (food) => food.id === id
        );

        if (!item) {
          toast.error("Food item not found");
          navigate("/restaurant/food-items");
          return;
        }

        setCategories(categoryData);

        setForm({
          categoryId: item.categoryId || "",
          name: item.name || "",
          description: item.description || "",
          price: item.price || "",
          imageUrl: item.imageUrl || "",
          isVegetarian: item.isVegetarian || false,
        });
      } catch (error) {
        toast.error("Failed to load food item");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, navigate]);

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
      setSaving(true);

      await updateFoodItem(id, {
        categoryId: form.categoryId,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        imageUrl: form.imageUrl.trim(),
        isVegetarian: form.isVegetarian,
      });

      toast.success("Food item updated successfully!");

      navigate("/restaurant/food-items");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.Message ||
          "Failed to update food item"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-6 text-center">Loading...</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-6">
      <Button
        variant="outline"
        onClick={() => navigate("/restaurant/food-items")}
      >
        ← Back to Food Items
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">
            Edit Food Item
          </CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block font-medium">
                Category
              </label>

              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                className="w-full rounded-md border p-3"
                required
              >
                <option value="">Select Category</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Food Name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-md border p-3"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                className="w-full rounded-md border p-3"
                rows={3}
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Price
              </label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                className="w-full rounded-md border p-3"
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Image URL
              </label>

              <input
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                className="w-full rounded-md border p-3"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isVegetarian"
                checked={form.isVegetarian}
                onChange={handleChange}
              />

              <label>Vegetarian Food</label>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Updating..." : "Update Food Item"}
            </Button>

          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default EditFoodItem;