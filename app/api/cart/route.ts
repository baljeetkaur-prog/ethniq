import dbConnect from "@/lib/db";
import Cart from "@/models/Cart";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import "@/models/Product";
import Product from "@/models/Product";
import "@/models/User";

// ============================
// GET CART
// ============================
export async function GET() {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return Response.json({ items: [] });
  }

  const cart = await Cart.findOne({
    user: session.user.id,
  }).populate("items.productId");

  return Response.json({
    items: cart?.items || [],
  });
}

// ============================
// ADD TO CART
// ============================
export async function POST(req: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return Response.json(
      {
        success: false,
        message: "Not logged in",
      },
      { status: 401 }
    );
  }

  const body = await req.json();

  let cart = await Cart.findOne({
    user: session.user.id,
  });

  // create cart if not exists
  if (!cart) {
    cart = await Cart.create({
      user: session.user.id,
      items: [],
    });
  }

  // find same item (product + size + color)
  const existingItem = cart.items.find(
    (item: any) =>
      item.productId.toString() === body.productId &&
      item.size === body.size &&
      item.variant?.color === body.variant?.color
  );

// Get product stock
const product = await Product.findById(body.productId);

if (!product) {
  return Response.json(
    {
      success: false,
      message: "Product not found",
    },
    { status: 404 }
  );
}


const selectedVariant = product.variants.find(
  (v:any) => v.color === body.variant?.color
);


const selectedSize = selectedVariant?.sizes.find(
  (s:any) => s.size === body.size
);


const availableStock = selectedSize?.stock || 0;


// check stock
if (!availableStock) {
  return Response.json(
    {
      success:false,
      message:"This size is out of stock."
    },
    {status:400}
  );
}


// if same item exists
if (existingItem) {

  const newQuantity =
    existingItem.quantity + (body.quantity || 1);


  if(newQuantity > availableStock){

    return Response.json(
      {
        success:false,
        message:`Only ${availableStock} item${
          availableStock === 1 ? "" : "s"
        } available for this size.`
      },
      {
        status:400
      }
    );

  }


  existingItem.quantity = newQuantity;


} else {


  if(body.quantity > availableStock){

    return Response.json(
      {
        success:false,
        message:`Only ${availableStock} item${
          availableStock === 1 ? "" : "s"
        } available for this size.`
      },
      {
        status:400
      }
    );

  }


  cart.items.push(body);

}
  await cart.save();

  return Response.json({
    success: true,
    cart,
  });
}

// ============================
// REMOVE ITEM
// ============================
export async function DELETE(req: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return Response.json(
      { success: false },
      { status: 401 }
    );
  }

  const {
    productId,
    size,
    variant,
  } = await req.json();

  await Cart.updateOne(
    { user: session.user.id },
    {
      $pull: {
        items: {
          productId,
          size,
          "variant.color": variant?.color,
        },
      },
    }
  );

  return Response.json({
    success: true,
  });
}

// ============================
// UPDATE QUANTITY
// ============================
export async function PUT(req: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return Response.json(
      { success: false },
      { status: 401 }
    );
  }

  const {
    productId,
    size,
    variant,
    quantity,
  } = await req.json();

  const cart = await Cart.findOne({
    user: session.user.id,
  });

  if (!cart) {
    return Response.json(
      { success: false },
      { status: 404 }
    );
  }

  const item = cart.items.find(
    (i: any) =>
      i.productId.toString() === productId &&
      i.size === size &&
      i.variant?.color === variant?.color
  );

if (!item) {
  return Response.json(
    {
      success: false,
      message: "Cart item not found.",
    },
    { status: 404 }
  );
}

// Don't allow quantity below 1
if (quantity < 1) {
  return Response.json(
    {
      success: false,
      message: "Quantity must be at least 1.",
    },
    { status: 400 }
  );
}

// Get latest product
const product = await Product.findById(productId);

if (!product) {
  return Response.json(
    {
      success: false,
      message: "Product not found.",
    },
    { status: 404 }
  );
}

// Find selected color variant
const selectedVariant = product.variants.find(
  (v: any) => v.color === variant?.color
);

if (!selectedVariant) {
  return Response.json(
    {
      success: false,
      message: "Variant not found.",
    },
    { status: 404 }
  );
}

// Find selected size
const selectedSize = selectedVariant.sizes.find(
  (s: any) => s.size === size
);

const availableStock = selectedSize?.stock || 0;

// Prevent quantity above stock
if (quantity > availableStock) {
  return Response.json(
    {
      success: false,
      message: `Only ${availableStock} item${
        availableStock === 1 ? "" : "s"
      } available in stock.`,
    },
    { status: 400 }
  );
}

// Update quantity
item.quantity = quantity;

await cart.save();

return Response.json({
  success: true,
});
}