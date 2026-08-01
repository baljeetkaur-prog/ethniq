import { Schema, models, model } from "mongoose";
import slugify from "slugify";

/**
 * Each color is now a full variant
 * (this is how Amazon / Myntra actually do it)
 */
const VariantSchema = new Schema(
  {
    color: {
      type: String,
      required: true,
    },

    colorCode: {
      type: String, 
    },

    images: [
      {
        url: { type: String, required: true },
        public_id: { type: String, required: true },
      },
    ],

    sizes: [
      {
        size: String, 
        stock: {
          type: Number,
          default: 0,
        },
      },
    ],
  },
  { _id: false }
);

const ProductSchema = new Schema(
  {
    // =====================
    // BASIC INFO
    // =====================
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      unique: true,
    },

    description: {
      type: String,
    },

    specifications: {
      type: String,
    },

    // =====================
    // PRICING
    // =====================
    originalPrice: {
      type: Number,
      required: true,
    },

    discountedPrice: {
      type: Number,
    },

    // =====================
    // CATEGORY
    // =====================
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // =====================
    // VARIANTS (MAIN UPGRADE 🔥)
    // =====================
    variants: [VariantSchema],

    // =====================
    // MAIN DISPLAY IMAGE
    // (fallback image if no variant selected)
    // =====================
    primaryImage: {
      url: {
        type: String,
        required: true,
      },
      public_id: {
        type: String,
        required: true,
      },
    },

    // =====================
    // PRODUCT ATTRIBUTES (FILTERING)
    // =====================
    fabric: {
      type: String, // silk, cotton, georgette
    },

    neckline: {
      type: String, // V-neck, Round, Sweetheart
    },

    sleeveType: {
      type: String, // sleeveless, full sleeve
    },

    waistType: {
      type: String, // high waist, mid waist
    },

    fitType: {
      type: String, // slim, regular, flared
    },

    occasion: {
      type: String, // bridal, party, festive
    },

    // =====================
    // INVENTORY (GLOBAL STOCK)
    // =====================
    totalStock: {
      type: Number,
      default: 0,
    },
    averageRating: {
  type: Number,
  default: 0,
},

reviewCount: {
  type: Number,
  default: 0,
},

    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
  type: Boolean,
  default: false,
},

isOnSale: {
  type: Boolean,
  default: false,
},
  },
  {
    timestamps: true,
  }
);

const Product =
  models.Product || model("Product", ProductSchema);

export default Product;