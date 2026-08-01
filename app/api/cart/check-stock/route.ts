import dbConnect from "@/lib/db";
import Product from "@/models/Product";

export async function POST(req: Request) {

  try {

    await dbConnect();

    const { items } = await req.json();

    console.log("CHECK STOCK ITEMS:", items);


    const result = [];


    for (const item of items) {


      const product = await Product.findById(
        item.productId
      );


      console.log(
        "PRODUCT FOUND:",
        product?._id
      );


     let availableStock = 0;

if (product) {
  const variant = product.variants?.find(
    (v: any) => v.color === item.variant?.color
  );

  const size = variant?.sizes?.find(
    (s: any) => s.size === item.size
  );

  availableStock = size?.stock || 0;
}

result.push({
  availableStock,
  outOfStock: availableStock <= 0,
});

    }


    return Response.json({
      success:true,
      items:result
    });


  } catch(error:any){

    console.error(
      "CHECK STOCK ERROR:",
      error
    );


    return Response.json(
      {
        success:false,
        message:error.message
      },
      {
        status:500
      }
    );

  }

}