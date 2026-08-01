import {
  Document,
  Page,
  Text,
  View,
  Image,
} from "@react-pdf/renderer";
import { invoiceStyles } from "./styles";


export default function InvoiceDocument({
  order,
  logo,
}: {
  order: any;
  logo: string;
}) {


  const subtotal = order.items.reduce(
    (sum: number, item: any) =>
      sum + item.price * item.quantity,
    0
  );


  const originalTotal = order.items.reduce(
    (sum: number, item: any) =>
      sum +
      (item.originalPrice || item.price) *
        item.quantity,
    0
  );


  const savings = originalTotal - subtotal;


  return (

    <Document>

      <Page
        size="A4"
        style={invoiceStyles.page}
      >


        {/* HEADER */}

       <View style={invoiceStyles.header}>

  <View>

   <Image
  src={logo}
  style={{
    width: 80,
    height: 50,
  }}
/>

    <Text>
      Ethniq Fashion Store
    </Text>

    <Text>
      www.ethniq.com
    </Text>

  </View>


          <View>

            <Text style={invoiceStyles.invoiceTitle}>
              INVOICE
            </Text>

            <Text>
              Invoice #
              {order._id.slice(-8)}
            </Text>

            <Text>
              Date:
              {" "}
              {new Date(
                order.createdAt
              ).toLocaleDateString()}
            </Text>

          </View>


        </View>



        {/* CUSTOMER */}

        <View style={invoiceStyles.section}>


          <Text style={invoiceStyles.heading}>
            Bill To
          </Text>


          <Text style={invoiceStyles.text}>
            {order.shippingAddress.fullName}
          </Text>


          <Text style={invoiceStyles.text}>
            {order.shippingAddress.address}
          </Text>


          <Text style={invoiceStyles.text}>
            {order.shippingAddress.city},{" "}
            {order.shippingAddress.state}
            {" - "}
            {order.shippingAddress.pincode}
          </Text>


          <Text style={invoiceStyles.text}>
            Phone:
            {" "}
            {order.shippingAddress.phone}
          </Text>


        </View>




        {/* PAYMENT */}

        <View style={invoiceStyles.section}>


          <Text style={invoiceStyles.heading}>
            Payment Details
          </Text>


          <Text>
            Status:
            {" "}
            {order.paymentStatus}
          </Text>


          <Text>
            Method:
            {" "}
            {
              order.paymentDetails
                ?.paymentMethodType ||
              "N/A"
            }
          </Text>


        </View>




        {/* PRODUCTS TABLE */}


        <View style={invoiceStyles.table}>


          <View
            style={[
              invoiceStyles.tableRow,
              invoiceStyles.tableHeader,
            ]}
          >

            <Text style={invoiceStyles.colItem}>
              Item
            </Text>

            <Text style={invoiceStyles.colQty}>
              Qty
            </Text>

            <Text style={invoiceStyles.colPrice}>
              Price
            </Text>

            <Text style={invoiceStyles.colTotal}>
              Total
            </Text>


          </View>



          {
            order.items.map(
              (
                item:any,
                index:number
              ) => (

              <View
                key={index}
                style={invoiceStyles.tableRow}
              >

                <Text style={invoiceStyles.colItem}>
                  {item.name}

                  {
                    item.variant?.color &&
                    ` (${item.variant.color})`
                  }

                  {
                    item.size &&
                    ` / ${item.size}`
                  }

                </Text>


                <Text style={invoiceStyles.colQty}>
                  {item.quantity}
                </Text>


                <Text style={invoiceStyles.colPrice}>
                  €{item.price}
                </Text>


                <Text style={invoiceStyles.colTotal}>
                  €
                  {
                    (
                      item.price *
                      item.quantity
                    ).toFixed(2)
                  }
                </Text>


              </View>

            ))
          }



        </View>





    {/* TOTALS */}

<View style={invoiceStyles.totals}>

  <View style={invoiceStyles.totalRow}>
    <Text>Subtotal</Text>
    <Text>€{subtotal.toFixed(2)}</Text>
  </View>

  <View style={invoiceStyles.totalRow}>
    <Text>Savings</Text>
    <Text>-€{savings.toFixed(2)}</Text>
  </View>

  {order.discountAmount > 0 && (
    <View style={invoiceStyles.totalRow}>
      <Text>Promo Discount</Text>
      <Text>-€{order.discountAmount.toFixed(2)}</Text>
    </View>
  )}

  <View style={invoiceStyles.totalRow}>
    <Text>Shipping</Text>
    <Text>FREE</Text>
  </View>

  <View style={invoiceStyles.totalRow}>
    <Text style={invoiceStyles.grandTotal}>Paid Amount</Text>
    <Text style={invoiceStyles.grandTotal}>
      €{(order.paidAmount ?? order.totalAmount).toFixed(2)}
    </Text>
  </View>

</View>




        {/* FOOTER */}

        <Text style={invoiceStyles.footer}>

        Thank you for shopping with Ethniq.

          {"\n"}

          This is a computer generated invoice.

        </Text>



      </Page>


    </Document>

  );

}