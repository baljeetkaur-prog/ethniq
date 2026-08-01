import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Category from "@/models/Category";

export async function GET() {
  try {
    await dbConnect();

    const categories = await Category.find({
      isFeatured: true,
    })
      .select("name slug image isFeatured")
      .sort({ name: 1 }); // alphabetical

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Error fetching featured categories" },
      { status: 500 }
    );
  }
}