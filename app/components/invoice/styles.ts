import {
  StyleSheet,
} from "@react-pdf/renderer";


export const invoiceStyles = StyleSheet.create({

  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
  },


  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },


 companyName: {
  fontSize: 22,
  fontWeight: "bold",
  marginBottom: 8,
},


  invoiceTitle: {
    fontSize: 24,
    textAlign: "right",
  },


  section: {
    marginBottom: 20,
  },


  heading: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
  },


  text: {
    marginBottom: 4,
  },


  table: {
    width: "100%",
    marginTop: 20,
  },


  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 8,
  },


  tableHeader: {
    backgroundColor: "#eeeeee",
    fontWeight: "bold",
  },


  colItem: {
    width: "45%",
  },


  colQty: {
    width: "10%",
    textAlign: "center",
  },


  colPrice: {
    width: "20%",
    textAlign: "right",
  },


  colTotal: {
    width: "25%",
    textAlign: "right",
  },


  totals: {
    marginTop: 20,
    marginLeft: "auto",
    width: 200,
  },


  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },


  grandTotal: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 10,
  },


  footer: {
    marginTop: 40,
    textAlign: "center",
    fontSize: 9,
    color: "#666",
  }

});