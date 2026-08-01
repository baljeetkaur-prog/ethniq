import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import InvoiceDocument from "@/app/components/invoice/InvoiceDocument";

async function getOrder(id: string) {
  await dbConnect();

  const order = await Order.findById(id);

  if (!order) return null;

  return JSON.parse(JSON.stringify(order));
}

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await getOrder(id);

  if (!order) {
    return <h1>Invoice not found</h1>;
  }

return (
  <InvoiceDocument
    order={order}
    logo="/logo.png"
  />
);
}