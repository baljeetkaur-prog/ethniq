import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE() {

  await dbConnect();

  try {

    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    await Cart.findOneAndUpdate(
      { user: session.user.id },
      { items: [] }
    );

    return Response.json({
      success: true,
    });

  } catch (error: any) {

    return Response.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}