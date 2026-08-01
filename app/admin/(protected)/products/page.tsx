"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "./adminproducts.css";

export default function ProductsPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    originalPrice: "",
    discountedPrice: "",
    category: "",
    description: "",
    specifications: "",
    fabric: "",
    neckline: "",
    sleeveType: "",
    waistType: "",
    fitType: "",
    occasion: "",

    // ✅ NEW FLAGS
    isFeatured: false,
    isOnSale: false,
  });

  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [primaryPreview, setPrimaryPreview] = useState("");

  const [uploading, setUploading] = useState(false);

  const handleToggle = (key: string) => {
    setForm((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }));
  };

  // =========================
  // VARIANTS (MATCH SCHEMA)
  // =========================
  const [variants, setVariants] = useState<any[]>([
    {
      color: "",
      colorCode: "",
      images: [],
      sizes: [],
    },
  ]);

  const addSize = (vIndex: number) => {
    const updated = [...variants];
    updated[vIndex].sizes.push({
      size: "",
      stock: "",
    });
    setVariants(updated);
  };

  // -------------------------
  // FETCH CATEGORIES
  // -------------------------
  const fetchCategories = async () => {
    const res = await fetch("/api/categories");
    const data = await res.json();
    setCategories(data.data || []);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // -------------------------
  // INPUT HANDLER
  // -------------------------
  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // -------------------------
  // PRIMARY IMAGE
  // -------------------------
  const handlePrimaryImage = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    setPrimaryFile(file);
    setPrimaryPreview(URL.createObjectURL(file));
  };

  // -------------------------
  // CLOUDINARY UPLOAD
  // -------------------------
  const uploadToCloudinary = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    return await res.json(); // {url, public_id}
  };

  // =========================
  // VARIANT HANDLERS
  // =========================
  const updateVariant = (index: number, key: string, value: any) => {
    const updated = [...variants];
    updated[index][key] = value;
    setVariants(updated);
  };

  const handleVariantImages = async (index: number, files: FileList) => {
    const uploads = await Promise.all(
      Array.from(files).map(uploadToCloudinary)
    );

    const updated = [...variants];
    updated[index].images = uploads;
    setVariants(updated);
  };

  const updateSizeStock = (vIndex: number, sIndex: number, value: string) => {
    const updated = [...variants];
    updated[vIndex].sizes[sIndex].stock = value;
    setVariants(updated);
  };

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        color: "",
        colorCode: "",
        images: [],
        sizes: [{ size: "", stock: "" }],
      },
    ]);
  };

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  };

  // -------------------------
  // SUBMIT
  // -------------------------
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setUploading(true);

    let primaryImage = null;

    if (primaryFile) {
      primaryImage = await uploadToCloudinary(primaryFile);
    }

    const slug = generateSlug(form.name);

    const res = await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...form,
        slug,
        primaryImage,

        variants: variants.map((v) => ({
          ...v,
          sizes: v.sizes.map((s: any) => ({
            ...s,
            stock: Number(s.stock || 0),
          })),
        })),

        originalPrice: Number(form.originalPrice),
        discountedPrice: form.discountedPrice
          ? Number(form.discountedPrice)
          : undefined,

        isFeatured: form.isFeatured,
        isOnSale: form.isOnSale,
      }),
    });

    const data = await res.json();

    setUploading(false);

    if (data.success) {
      alert("Product created!");
      router.push("/admin/dashboard");
    } else {
      alert(data.message);
    }
  };

  useEffect(() => {
    const original = Number(form.originalPrice);
    const discounted = Number(form.discountedPrice);

    if (original && discounted) {
      setForm((prev) => ({
        ...prev,
        isOnSale: discounted < original,
      }));
    }
  }, [form.originalPrice, form.discountedPrice]);

  return (
    <div className="adminProductsPage">
      <div className="adminProductsContainer">
        {/* HEADER */}
        <div className="adminProductsHeader">
          <button className="backBtn" onClick={() => router.push("/admin/dashboard")}>
            ← Back
          </button>
          <h1>Add New Product</h1>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="adminProductsForm">
          {/* BASIC INFO */}
          <div className="formGroup">
            <label>Product Name</label>
            <input
              name="name"
              placeholder="Product Name"
              onChange={handleChange}
              required
            />
          </div>

          <div className="formGroup">
            <label>Original Price</label>
            <div className="priceInputWrapper">
              <span>€</span>
              <input
                name="originalPrice"
                type="text"
                placeholder="999"
                value={form.originalPrice}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setForm({ ...form, originalPrice: value });
                }}
                required
              />
            </div>
          </div>

          <div className="formGroup">
            <label>Discounted Price</label>
            <div className="priceInputWrapper">
              <span>€</span>
              <input
                name="discountedPrice"
                type="text"
                placeholder="799"
                value={form.discountedPrice}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setForm({ ...form, discountedPrice: value });
                }}
              />
            </div>
          </div>

          <div className="formGroup">
            <label>Category</label>
            <select name="category" onChange={handleChange} required>
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* ATTRIBUTES */}
          <div className="formGroup">
            <label>Fabric</label>
            <input name="fabric" placeholder="Fabric" onChange={handleChange} />
          </div>

          <div className="formGroup">
            <label>Neckline</label>
            <input name="neckline" placeholder="Neckline" onChange={handleChange} />
          </div>

          <div className="formGroup">
            <label>Sleeve Type</label>
            <input name="sleeveType" placeholder="Sleeve Type" onChange={handleChange} />
          </div>

          <div className="formGroup">
            <label>Waist Type</label>
            <input name="waistType" placeholder="Waist Type" onChange={handleChange} />
          </div>

          <div className="formGroup">
            <label>Fit Type</label>
            <input name="fitType" placeholder="Fit Type" onChange={handleChange} />
          </div>

          <div className="formGroup">
            <label>Occasion</label>
            <input name="occasion" placeholder="Occasion" onChange={handleChange} />
          </div>

          {/* PRIMARY IMAGE */}
          <div className="formGroup primaryImageSection">
            <label>Primary Image</label>
            <input type="file" onChange={handlePrimaryImage} accept="image/*" />
            {primaryPreview && (
              <img src={primaryPreview} alt="Preview" className="primaryPreview" />
            )}
          </div>

          {/* VARIANTS */}
          <div className="formGroup variantsSection">
            <label>Variants</label>

            {variants.map((v, i) => (
              <div key={i} className="variantCard">
                <div className="formGroup">
                  <input
                    placeholder="Color Name"
                    value={v.color}
                    onChange={(e) => updateVariant(i, "color", e.target.value)}
                  />
                </div>

                <div className="formGroup">
                  <input
                    placeholder="Color Code (e.g. #FF0000)"
                    value={v.colorCode}
                    onChange={(e) => updateVariant(i, "colorCode", e.target.value)}
                  />
                </div>

                <div className="formGroup">
                  <label>Variant Images</label>
                  <input
                    type="file"
                    multiple
                    onChange={(e) => handleVariantImages(i, e.target.files!)}
                    accept="image/*"
                  />
                </div>

                {/* SIZE SECTION */}
                <div style={{ marginTop: "16px" }}>
                  <label>Available Sizes</label>
                  {v.sizes.map((s: any, j: number) => (
                    <div key={j} className="sizeRow">
                      <input
                        placeholder="Size (S / M / L / XL / Free Size)"
                        value={s.size}
                        onChange={(e) => {
                          const updated = [...variants];
                          updated[i].sizes[j].size = e.target.value;
                          setVariants(updated);
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Stock"
                        value={s.stock}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "");
                          updateSizeStock(i, j, value);
                        }}
                      />
                    </div>
                  ))}

                  <button
                    type="button"
                    className="addBtn"
                    onClick={() => addSize(i)}
                  >
                    + Add Size
                  </button>
                </div>
              </div>
            ))}

            <button type="button" className="addBtn" onClick={addVariant}>
              + Add Another Variant
            </button>
          </div>

          {/* DESCRIPTION & SPECIFICATIONS */}
          <div className="formGroup">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Detailed product description..."
              rows={4}
              onChange={handleChange}
            />
          </div>

          <div className="formGroup">
            <label>Specifications</label>
            <textarea
              name="specifications"
              placeholder="Material, care instructions, etc."
              rows={3}
              onChange={handleChange}
            />
          </div>

          {/* FLAGS */}
          <div className="flagGroup">
            <label>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={() => handleToggle("isFeatured")}
              />
              Featured Product
            </label>

            <label>
              <input
                type="checkbox"
                checked={form.isOnSale}
                onChange={() => handleToggle("isOnSale")}
              />
              On Sale
            </label>
          </div>

          <button type="submit" className="submitBtn" disabled={uploading}>
            {uploading ? "Creating Product..." : "Create Product"}
          </button>
        </form>
      </div>
    </div>
  );
}