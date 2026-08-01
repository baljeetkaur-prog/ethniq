"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditProduct() {
  const { id } = useParams();
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [product, setProduct] = useState<any>(null);
  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // =========================
  // FETCH
  // =========================
  useEffect(() => {
    const fetchData = async () => {
      const [p, c] = await Promise.all([
        fetch(`/api/products/${id}`),
        fetch("/api/categories"),
      ]);

      const pd = await p.json();
      const cd = await c.json();

      if (pd.success) setProduct(pd.data);
      setCategories(cd.data || []);
    };

    if (id) fetchData();
  }, [id]);

  // =========================
  // BASIC CHANGE
  // =========================
  const handleChange = (e: any) => {
    setProduct({ ...product, [e.target.name]: e.target.value });
  };

  // =========================
  // CLOUDINARY UPLOAD
  // =========================
  const uploadToCloudinary = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    return await res.json();
  };

  // =========================
  // VARIANT HANDLERS
  // =========================
  const updateVariant = (i: number, key: string, value: any) => {
    const updated = [...product.variants];
    updated[i][key] = value;
    setProduct({ ...product, variants: updated });
  };

  const addVariant = () => {
    setProduct({
      ...product,
      variants: [
        ...product.variants,
        {
          color: "",
          colorCode: "",
          images: [],
          sizes: [],
        },
      ],
    });
  };

  const removeVariant = (i: number) => {
    const updated = [...product.variants];
    updated.splice(i, 1);
    setProduct({ ...product, variants: updated });
  };

  // =========================
  // SIZE HANDLERS
  // =========================
  const addSize = (vi: number) => {
    const updated = [...product.variants];
    updated[vi].sizes.push({ size: "", stock: 0 });
    setProduct({ ...product, variants: updated });
  };

  const updateSize = (vi: number, si: number, key: string, value: any) => {
    const updated = [...product.variants];
    updated[vi].sizes[si][key] = value;
    setProduct({ ...product, variants: updated });
  };

  const removeSize = (vi: number, si: number) => {
    const updated = [...product.variants];
    updated[vi].sizes.splice(si, 1);
    setProduct({ ...product, variants: updated });
  };

  // =========================
  // IMAGE UPLOAD
  // =========================
  const handleVariantImages = async (vi: number, files: FileList) => {
    const uploads = await Promise.all(
      Array.from(files).map(uploadToCloudinary)
    );

    const updated = [...product.variants];
    updated[vi].images = [
      ...(updated[vi].images || []),
      ...uploads,
    ];

    setProduct({ ...product, variants: updated });
  };

  // =========================
  // REMOVE IMAGE (UI ONLY)
  // =========================
  const removeImage = (vi: number, imgIndex: number) => {
    const updated = [...product.variants];
    updated[vi].images.splice(imgIndex, 1);
    setProduct({ ...product, variants: updated });
  };

  // =========================
  // UPDATE SUBMIT
  // =========================
  const handleUpdate = async (e: any) => {
    e.preventDefault();
    setUploading(true);

    let updatedPrimary = product.primaryImage;

    if (primaryFile) {
      updatedPrimary = await uploadToCloudinary(primaryFile);
    }

    const res = await fetch(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...product,
        primaryImage: updatedPrimary,
        originalPrice: Number(product.originalPrice),
        discountedPrice: Number(product.discountedPrice),
        totalStock: Number(product.totalStock),
      }),
    });

    const data = await res.json();
    setUploading(false);

    if (data.success) {
      alert("Updated!");
      router.push("/admin/products/view");
    } else {
      alert("Error");
    }
  };

  if (!product) return <p>Loading...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Edit Product (Full Admin)</h1>

      <form onSubmit={handleUpdate} style={{ width: 700 }}>

        {/* ================= BASIC ================= */}
        <input name="name" value={product.name} onChange={handleChange} />
        <input name="slug" value={product.slug || ""} onChange={handleChange} />

        <input name="originalPrice" value={product.originalPrice} onChange={handleChange} />
        <input name="discountedPrice" value={product.discountedPrice} onChange={handleChange} />
        <input name="totalStock" value={product.totalStock} onChange={handleChange} />

        <select name="category" value={product.category?._id || product.category} onChange={handleChange}>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <textarea name="description" value={product.description} onChange={handleChange} />
        <textarea name="specifications" value={product.specifications} onChange={handleChange} />

        {/* ================= ATTRIBUTES ================= */}
        <input name="fabric" value={product.fabric || ""} onChange={handleChange} />
        <input name="neckline" value={product.neckline || ""} onChange={handleChange} />
        <input name="sleeveType" value={product.sleeveType || ""} onChange={handleChange} />
        <input name="waistType" value={product.waistType || ""} onChange={handleChange} />
        <input name="fitType" value={product.fitType || ""} onChange={handleChange} />
        <input name="occasion" value={product.occasion || ""} onChange={handleChange} />

        {/* ================= PRIMARY IMAGE ================= */}
        <img src={product.primaryImage?.url} width={100} />
        <input type="file" onChange={(e: any) => setPrimaryFile(e.target.files[0])} />

        {/* ================= VARIANTS ================= */}
        <h3>Variants</h3>

        {product.variants?.map((v: any, i: number) => (
          <div key={i} style={{ border: "1px solid #ccc", padding: 10 }}>

            <input value={v.color} onChange={(e) => updateVariant(i, "color", e.target.value)} />
            <input value={v.colorCode} onChange={(e) => updateVariant(i, "colorCode", e.target.value)} />

            {/* IMAGES */}
            <input type="file" multiple onChange={(e: any) => handleVariantImages(i, e.target.files)} />

            <div style={{ display: "flex", gap: 10 }}>
              {v.images?.map((img: any, j: number) => (
                <div key={j}>
                  <img src={img.url} width={70} />
                  <button type="button" onClick={() => removeImage(i, j)}>X</button>
                </div>
              ))}
            </div>

            {/* SIZES */}
            {v.sizes?.map((s: any, j: number) => (
              <div key={j}>
                <input value={s.size} onChange={(e) => updateSize(i, j, "size", e.target.value)} />
                <input type="number" value={s.stock} onChange={(e) => updateSize(i, j, "stock", Number(e.target.value))} />
                <button type="button" onClick={() => removeSize(i, j)}>Remove</button>
              </div>
            ))}

            <button type="button" onClick={() => addSize(i)}>+ Size</button>
            <button type="button" onClick={() => removeVariant(i)}>Delete Variant</button>

          </div>
        ))}

        <button type="button" onClick={addVariant}>+ Add Variant</button>

        {/* ACTIVE */}
        <select name="isActive" value={String(product.isActive)} onChange={handleChange}>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <button type="submit" disabled={uploading}>
          {uploading ? "Updating..." : "Update Product"}
        </button>
      </form>
    </div>
  );
}