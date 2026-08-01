import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";

// 👉 CREATE CATEGORY
export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    const { name, slug, image, description, isFeatured } = body;

    if (!name || !slug || !image?.url || !image?.public_id) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    const existing = await Category.findOne({
      $or: [{ name }, { slug }],
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "Category already exists" },
        { status: 400 }
      );
    }

    const category = await Category.create({
      name,
      slug,
      image,
      description,
      isFeatured: isFeatured || false,
    });

    return NextResponse.json({
      success: true,
      data: category,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Server Error", error },
      { status: 500 }
    );
  }
}


export async function GET(req: Request) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const featured = searchParams.get("featured");

    const query: any = {};

    if (featured === "true") {
      query.isFeatured = true;
    }

const categories = await Category.find(query).sort({
  name: 1,
});

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Server Error", error },
      { status: 500 }
    );
  }
}