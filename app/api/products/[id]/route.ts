import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import cloudinary from "@/lib/cloudinary";
import mongoose from "mongoose";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    let product;

    // =========================
    // DETECT ID vs SLUG
    // =========================
    if (mongoose.Types.ObjectId.isValid(id)) {
      // ✅ Fetch by Mongo ID
      product = await Product.findById(id).populate("category");
    } else {
      // ✅ Fetch by SLUG
      product = await Product.findOne({ slug: id }).populate("category");
    }

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // =========================
    // NORMALIZE RESPONSE
    // =========================
 const normalized = {
  ...product.toObject(),
  totalStock: product.totalStock || 0,
  variants: product.variants || [],
  isFeatured: product.isFeatured ?? false,
  isOnSale: product.isOnSale ?? false,
};

    return NextResponse.json({
      success: true,
      data: normalized,
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const body = await req.json();

    const existingProduct = await Product.findById(id);

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // =========================
    // PRIMARY IMAGE UPDATE
    // =========================
    if (
      body.primaryImage?.public_id &&
      body.primaryImage.public_id !== existingProduct.primaryImage?.public_id
    ) {
      await cloudinary.uploader.destroy(
        existingProduct.primaryImage.public_id
      );
    }

    // =========================
    // VARIANT IMAGE CLEANUP (IMPORTANT FIX)
    // =========================
    const oldVariants = existingProduct.variants || [];
    const newVariants = body.variants || [];

    for (const oldV of oldVariants) {
      const matchingNew = newVariants.find(
        (v: any) => v.color === oldV.color
      );

      // if variant removed entirely
      if (!matchingNew) {
        for (const img of oldV.images || []) {
          if (img.public_id) {
            await cloudinary.uploader.destroy(img.public_id);
          }
        }
      } else {
        // check removed images inside variant
        for (const oldImg of oldV.images || []) {
          const stillExists = matchingNew.images?.find(
            (img: any) => img.public_id === oldImg.public_id
          );

          if (!stillExists && oldImg.public_id) {
            await cloudinary.uploader.destroy(oldImg.public_id);
          }
        }
      }
    }

    // =========================
    // UPDATE PRODUCT
    // =========================
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      body,
      { new: true }
    );

    return NextResponse.json({
      success: true,
      data: updatedProduct,
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Error updating product", error },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    // =========================
    // PRIMARY IMAGE DELETE
    // =========================
    if (product.primaryImage?.public_id) {
      await cloudinary.uploader.destroy(product.primaryImage.public_id);
    }

    // =========================
    // VARIANTS IMAGE DELETE
    // =========================
    for (const variant of product.variants || []) {
      for (const img of variant.images || []) {
        if (img.public_id) {
          await cloudinary.uploader.destroy(img.public_id);
        }
      }
    }

    // =========================
    // DELETE PRODUCT
    // =========================
    await Product.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Product and all variant images deleted",
    });

  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Error deleting product", error },
      { status: 500 }
    );
  }
}