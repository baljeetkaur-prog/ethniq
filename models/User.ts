import { Schema, model, models } from "mongoose";

const AddressSchema = new Schema(
  {
    fullName: {
      type: String,
      default: "",
    },

    mobileNumber: {
      type: String,
      default: "",
    },

    pincode: {
      type: String,
      default: "",
    },

    addressLine: {
      type: String,
      default: "",
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    landmark: {
      type: String,
      default: "",
    },

    addressType: {
      type: String,
      enum: ["Home", "Work"],
      default: "Home",
    },

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: false,
      default: "",
    },
    provider: {
  type: String,
  enum: ["credentials", "google"],
  default: "credentials",
},

    firstName: {
      type: String,
      default: "",
    },

    lastName: {
      type: String,
      default: "",
    },

    mobileNumber: {
      type: String,
      default: "",
    },

    role: {
      type: String,
      enum: ["user"],
      default: "user",
    },

    // NEW
    addresses: [AddressSchema],
  },
  { timestamps: true }
);

const User =
  models.User || model("User", UserSchema);

export default User;