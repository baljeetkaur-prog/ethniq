"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaEdit, FaTrash } from "react-icons/fa";
import "./categories.css";

export default function CategoriesPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    isFeatured: false,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [categories, setCategories] = useState<any[]>([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState("");

  const openEditModal = (cat: any) => {
    setEditingCategory(cat);
    setEditPreview(cat.image?.url || "");
    setEditImageFile(null);
    setEditModalOpen(true);
  };

  const handleEditChange = (e: any) => {
    setEditingCategory({
      ...editingCategory,
      [e.target.name]: e.target.value,
    });
  };

  // Fetch categories
  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data.data || []);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Auto-generate slug
  const handleNameChange = (e: any) => {
    const value = e.target.value;
    setForm({
      ...form,
      name: value,
      slug: value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    });
  };

  const handleImage = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const uploadToCloudinary = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    return { url: data.url, public_id: data.public_id };
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    let image = null;
    if (imageFile) {
      image = await uploadToCloudinary(imageFile);
    }

    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, image }),
    });

    const data = await res.json();

    if (data.success) {
      setForm({ name: "", slug: "", description: "", isFeatured: false });
      setImageFile(null);
      setPreview("");
      fetchCategories();
    } else {
      alert(data.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (data.success) {
      fetchCategories();
    } else {
      alert(data.message);
    }
  };

  const handleUpdate = async () => {
    let image = editingCategory.image;

    if (editImageFile) {
      image = await uploadToCloudinary(editImageFile);
    }

    const res = await fetch(`/api/categories/${editingCategory._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editingCategory, image }),
    });

    const data = await res.json();

    if (data.success) {
      setEditModalOpen(false);
      setEditingCategory(null);
      setEditImageFile(null);
      fetchCategories();
    } else {
      alert(data.message);
    }
  };

  return (
    <div className="cat-wrapper">
      <div className="cat-container">
        {/* HEADER */}
        <div className="cat-header">
          <button className="backBtn" onClick={() => router.push("/admin/dashboard")}>
            ← Back
          </button>
          <h1>Manage Categories</h1>
        </div>

        {/* ADD NEW CATEGORY FORM */}
        <div className="cat-form-section">
          <h2>Add New Category</h2>
          <form onSubmit={handleSubmit} className="cat-form">
            <div className="formGroup">
              <label>Category Name</label>
              <input
                placeholder="Category name"
                value={form.name}
                onChange={handleNameChange}
                required
              />
            </div>

            <div className="formGroup">
              <label>Slug</label>
              <input placeholder="Slug" value={form.slug} disabled />
            </div>

            <div className="formGroup">
              <label>Description</label>
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="formGroup">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                Featured Category
              </label>
            </div>

            <div className="formGroup">
              <label>Category Image</label>
              <input type="file" onChange={handleImage} accept="image/*" />
              {preview && <img src={preview} alt="preview" className="preview-img" />}
            </div>

            <button type="submit" className="submitBtn">Add Category</button>
          </form>
        </div>

        {/* CATEGORIES LIST */}
        <div className="cat-list-section">
          <h2>All Categories ({categories.length})</h2>

          <table className="cat-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Slug</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td>
                    {cat.image?.url ? (
                      <img src={cat.image.url} alt={cat.name} className="cat-thumb" />
                    ) : (
                      <span style={{ color: "#ccc" }}>No image</span>
                    )}
                  </td>
                  <td>{cat.name}</td>
                  <td>{cat.slug}</td>
                  <td>{cat.isFeatured ? "⭐ Yes" : "No"}</td>
                  <td className="cat-actions">
                    <FaEdit
                      className="icon edit"
                      onClick={() => openEditModal(cat)}
                      title="Edit Category"
                    />
                    <FaTrash
                      className="icon delete"
                      onClick={() => handleDelete(cat._id)}
                      title="Delete Category"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editModalOpen && editingCategory && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Edit Category</h2>

            <div className="formGroup">
              <label>Name</label>
              <input
                name="name"
                value={editingCategory.name}
                onChange={handleEditChange}
              />
            </div>

            <div className="formGroup">
              <label>Slug</label>
              <input
                name="slug"
                value={editingCategory.slug}
                onChange={handleEditChange}
              />
            </div>

            <div className="formGroup">
              <label>Description</label>
              <textarea
                name="description"
                value={editingCategory.description || ""}
                onChange={handleEditChange}
                rows={3}
              />
            </div>

            <div className="formGroup">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editingCategory.isFeatured}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      isFeatured: e.target.checked,
                    })
                  }
                />
                Featured Category
              </label>
            </div>

            <div className="formGroup">
              <label>Image</label>
              {editPreview && <img src={editPreview} alt="current" className="preview-img" />}
              <input
                type="file"
                onChange={(e: any) => {
                  const file = e.target.files[0];
                  if (file) {
                    setEditImageFile(file);
                    setEditPreview(URL.createObjectURL(file));
                  }
                }}
              />
            </div>

            <div className="modal-actions">
              <button onClick={handleUpdate} className="submitBtn">
                Update Category
              </button>
              <button onClick={() => setEditModalOpen(false)} className="cancelBtn">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}