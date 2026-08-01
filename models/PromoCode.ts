import { Schema, model, models } from "mongoose";

const PromoCodeSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    discountType: {
      type: String,
      enum: ["percentage", "fixed"],
      required: true,
    },

    discountValue: {
      type: Number,
      required: true,
    },

    minimumOrderAmount: {
      type: Number,
      default: 0,
    },

    maximumDiscount: {
      type: Number,
    },

    usageLimit: {
      type: Number,
      default: 999999,
    },

    usedCount: {
      type: Number,
      default: 0,
    },

    active: {
      type: Boolean,
      default: true,
    },

    startDate: Date,

    expiryDate: Date,
  },
  {
    timestamps: true,
  }
);

export default models.PromoCode ||
  model("PromoCode", PromoCodeSchema);