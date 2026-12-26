import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getMyCategories,
  createCategory,
  deleteCategory,
} from "@/services/foodCategoryService";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const fetchCategories = async () => {
    try {
      const data = await getMyCategories();
      setCategories(data);
    } catch (error) {
      toast.error("Failed to load categories");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setLoading(true);

      await createCategory({
        name: name.trim(),
        description: description.trim(),
      });

      toast.success("Category created successfully!");

      setName("");
      setDescription("");

      await fetchCategories();
      navigate("/restaurant");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.Message ||
          "Failed to create category"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      await deleteCategory(id);
      toast.success("Category deleted successfully!");
      await fetchCategories();
    } catch (error) {
      toast.error("Failed to delete category");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
          <Button
    variant="outline"
    onClick={() => navigate("/restaurant")}
  >
    ← Back to Dashboard
  </Button>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Manage Categories</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block font-medium">
                Category Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Pizza"
                className="w-full rounded-md border p-3"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Category description"
                className="w-full rounded-md border p-3"
                rows={3}
              />
            </div>

            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Category"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>My Categories</CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          {categories.length === 0 ? (
            <p className="text-gray-500">No categories found.</p>
          ) : (
            categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div>
                  <h3 className="font-semibold">{category.name}</h3>
                  <p className="text-sm text-gray-500">
                    {category.description}
                  </p>
                </div>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(category.id)}
                >
                  Delete
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default ManageCategories;