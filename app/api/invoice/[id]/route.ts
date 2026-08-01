import { NextResponse } from "next/server";
import { renderToBuffer, DocumentProps } from "@react-pdf/renderer";
import React from "react";

import dbConnect from "@/lib/db";
import Order from "@/models/Order";

import InvoiceDocument from "@/app/components/invoice/InvoiceDocument";
import { getLogoBase64 } from "@/lib/getLogo";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    const order = await Order.findById(id).populate(
      "user",
      "firstName lastName mobileNumber"
    );

    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    const orderData = JSON.parse(JSON.stringify(order));
    const logo = getLogoBase64();

    // Generate real Buffer
    const pdfBuffer = await renderToBuffer(
      React.createElement(InvoiceDocument, {
        order: orderData,
        logo: logo,
      }) as React.ReactElement<DocumentProps>
    );

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=invoice-${id}.pdf`,
      },
    });
  } catch (error) {
    console.error("Invoice Error:", error);

    return new NextResponse("Failed to generate invoice", {
      status: 500,
    });
  }
}