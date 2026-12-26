
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  getMyAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/services/addressService";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";

const initialFormData = {
  addressLine: "",
  city: "",
  state: "",
  landmark: "",
  pincode: "",
  addressType: "Home",
  latitude: 0,
  longitude: 0,
};

function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);

  // Fetch customer addresses
  const fetchAddresses = async () => {
    try {
      const data = await getMyAddresses();
      setAddresses(data);
    } catch (error) {
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // Reset form
  const resetForm = () => {
    setFormData({ ...initialFormData });
    setEditingId(null);
    setShowForm(false);
  };

  // Add / Update address
  const handleAddress = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId) {
        await updateAddress(editingId, formData);
        toast.success("Address updated successfully");
      } else {
        await addAddress(formData);
        toast.success("Address added successfully");
      }

      resetForm();
      await fetchAddresses();
    } catch (error) {
      const errorData = error.response?.data;

      const validationErrors = errorData?.errors
        ? Object.values(errorData.errors).flat().join(", ")
        : null;

      toast.error(
        validationErrors ||
        errorData?.message ||
        errorData?.title ||
        "Failed to save address"
      );
    } finally {
      setSaving(false);
    }
  };

  // Open form for editing
  const handleEdit = (address) => {
    setEditingId(address.id);

    setFormData({
      addressLine: address.addressLine || "",
      city: address.city || "",
      state: address.state || "",
      landmark: address.landmark || "",
      pincode: address.pincode || "",
      addressType: address.addressType || "Home",
      latitude: address.latitude ?? 0,
      longitude: address.longitude ?? 0,
    });

    setShowForm(true);
  };

  // Delete address
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    try {
      await deleteAddress(id);
      toast.success("Address deleted successfully");
      await fetchAddresses();
    } catch (error) {
      toast.error("Failed to delete address");
    }
  };

  // Set default address
  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      toast.success("Default address updated");
      await fetchAddresses();
    } catch (error) {
      toast.error("Failed to update default address");
    }
  };

  if (loading) {
    return <p className="p-6">Loading addresses...</p>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">

      {/* Heading */}
      <div>
        <h1 className="text-2xl font-bold">My Addresses</h1>
        <p className="text-gray-500">
          Manage your delivery addresses
        </p>
      </div>

      {/* Add Address Button */}
      <div className="flex justify-end">
        <Button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setEditingId(null);
              setFormData({ ...initialFormData });
              setShowForm(true);
            }
          }}
        >
          {showForm ? "Cancel" : "+ Add New Address"}
        </Button>
      </div>

      {/* Address Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Address" : "Add New Address"}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleAddress} className="space-y-4">

              <input
                className="w-full border rounded-md p-2"
                placeholder="Address Line"
                required
                maxLength={200}
                value={formData.addressLine}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    addressLine: e.target.value,
                  })
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <input
                  className="border rounded-md p-2"
                  placeholder="City"
                  required
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      city: e.target.value,
                    })
                  }
                />

                <input
                  className="border rounded-md p-2"
                  placeholder="State"
                  required
                  value={formData.state}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      state: e.target.value,
                    })
                  }
                />

                <input
                  className="border rounded-md p-2"
                  placeholder="Pincode"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                    })
                  }
                />

                <select
                  className="border rounded-md p-2"
                  value={formData.addressType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      addressType: e.target.value,
                    })
                  }
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>

              </div>

              <input
                className="w-full border rounded-md p-2"
                placeholder="Landmark (Optional)"
                value={formData.landmark}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    landmark: e.target.value,
                  })
                }
              />

              {/* Latitude and Longitude */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Latitude
                  </label>

                  <input
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    required
                    className="w-full border rounded-md p-2"
                    placeholder="e.g. 23.2599"
                    value={formData.latitude}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        latitude:
                          e.target.value === ""
                            ? ""
                            : Number(e.target.value),
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Longitude
                  </label>

                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    required
                    className="w-full border rounded-md p-2"
                    placeholder="e.g. 77.4126"
                    value={formData.longitude}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        longitude:
                          e.target.value === ""
                            ? ""
                            : Number(e.target.value),
                      })
                    }
                  />
                </div>

              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Address"
                    : "Save Address"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>

            </form>
          </CardContent>
        </Card>
      )}

      {/* Address List */}
      {addresses.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No addresses added yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">

          {addresses.map((address) => (
            <Card key={address.id}>

              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>{address.addressType}</span>

                  {address.isDefault && (
                    <span className="text-sm text-green-600">
                      Default
                    </span>
                  )}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">

                <p className="font-medium">
                  {address.addressLine}
                </p>

                {address.landmark && (
                  <p className="text-gray-500">
                    Landmark: {address.landmark}
                  </p>
                )}

                <p>
                  {address.city}, {address.state} - {address.pincode}
                </p>

                <p className="text-sm text-gray-500">
                  Latitude: {address.latitude} <br />
                  Longitude: {address.longitude}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">

                  {!address.isDefault && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSetDefault(address.id)}
                    >
                      Set as Default
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(address)}
                  >
                    Edit
                  </Button>

                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(address.id)}
                  >
                    Delete
                  </Button>

                </div>

              </CardContent>
            </Card>
          ))}

        </div>
      )}

    </div>
  );
}

export default Addresses;
