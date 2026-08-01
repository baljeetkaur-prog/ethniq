import { Schema, model, models, Document, Types } from "mongoose";

/**
 * ITEM TYPE
 */
interface OrderItem {
  productId: Types.ObjectId;
   slug?: string;

  name: string;

  price: number;

  originalPrice: number;

  quantity: number;

  variant?: {
    color?: string;
    image?: string;
  };

  size?: string;

returnRequest?: {
  type?: "return" | "exchange";

  reason?: string;

  status?:
    | "requested"
    | "approved"
    | "rejected"
    | "pickup_scheduled"
    | "picked"
    | "received"
    | "exchange_shipped"
    | "refunded"
    | "completed";

  requestedAt?: Date;

  processedAt?: Date;

  completedAt?: Date;

  adminNote?: string;

  refundAmount?: number;

  stripeRefundId?: string;

  refundStatus?: "none" | "pending" | "processed" | "failed";

  refundedAt?: Date;

  exchangeSize?: string;

  exchangeColor?: string;

  exchangeTrackingId?: string;
};
}

/**
 * GUEST TYPE
 */
interface GuestInfo {
  name: string;
  phone: string;
  email?: string;
}

/**
 * ORDER TYPE - UPDATED
 */
export interface IOrder extends Document {
  user?: Types.ObjectId | null;
  guest?: GuestInfo;
  items: OrderItem[];

  totalAmount: number;

  promoCode?: string;

  discountAmount?: number;

  paidAmount?: number;

  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };

paymentStatus:
  | "pending"
  | "paid"
  | "failed"
  | "refunded";
  orderStatus: "processing" | "shipped" | "delivered" | "cancelled";
  deliveredAt?: Date;

  // ✅ NEW - Stripe Payment Info
paymentDetails: {
  stripeSessionId?: string;
  stripePaymentIntentId?: string;

  // Cancellation refund
  stripeCancelRefundId?: string;

  cancelRefundStatus?: "none" | "processed" | "failed";

  cancelRefundedAt?: Date;

  cardLast4?: string;
  cardBrand?: string;
  cardExpiryMonth?: number;
  cardExpiryYear?: number;
  paymentMethodType?: string;

  billingName?: string;
  billingEmail?: string;
  billingPhone?: string;

  billingAddress?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
};
}

/**
 * SCHEMA - UPDATED
 */
const OrderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    guest: {
      name: String,
      phone: String,
      email: String,
    },

items: [
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    slug: String,

    name: String,

    price: Number,

    originalPrice: Number,

    quantity: Number,

    variant: {
      color: String,
      image: String,
    },

    size: String,

    // ✅ ADD HERE
   returnRequest: {
  type: {
    type: String,
    enum: ["return", "exchange"],
  },

  reason: String,

  status: {
    type: String,
    enum: [
      "requested",
      "approved",
      "rejected",
      "pickup_scheduled",
      "picked",
      "received",
      "exchange_shipped",
      "refunded",
      "completed",
    ],
  },

  requestedAt: Date,

  processedAt: Date,

  completedAt: Date,

  adminNote: String,
refundAmount: Number,

stripeRefundId: String,

refundStatus: {
  type: String,
  enum: ["none", "pending", "processed", "failed"],
  default: "none",
},

refundedAt: Date,

exchangeSize: String,

exchangeColor: String,

exchangeTrackingId: String,
},
  },
],

    totalAmount: {
      type: Number,
      required: true,
    },
    promoCode: {
  type: String,
  default: null,
},

discountAmount: {
  type: Number,
  default: 0,
},
paidAmount: {
  type: Number,
  default: 0,
},

    // ✅ Enhanced Shipping Address
    shippingAddress: {
      fullName: { type: String, default: "" },
      phone: { type: String, default: "" },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
    },

paymentStatus: {
  type: String,
  enum: ["pending", "paid", "failed", "refunded"],
  default: "pending",
},
paymentDetails: {
  stripeSessionId: String,
  stripePaymentIntentId: String,

  // Cancellation refund
  stripeCancelRefundId: String,

  cancelRefundStatus: {
    type: String,
    enum: ["none", "processed", "failed"],
    default: "none",
  },

  cancelRefundedAt: Date,

  cardLast4: String,
  cardBrand: String,
  cardExpiryMonth: Number,
  cardExpiryYear: Number,
  paymentMethodType: String,

  billingName: String,
  billingEmail: String,
  billingPhone: String,

  billingAddress: {
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String,
  },
},

   orderStatus: {
  type: String,
  enum: ["processing", "shipped", "delivered", "cancelled"],
  default: "processing",
},

deliveredAt: Date,
    
    
  },
  { timestamps: true }
);

const Order = models.Order || model<IOrder>("Order", OrderSchema);

export default Order;