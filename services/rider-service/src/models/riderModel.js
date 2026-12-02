
const mongoose = require("mongoose");

const riderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true
    },

    email: {
      type: String,
      required: true,
      unique: true
    },

    phone: {
      type: String,
      required: true
    },

    password: {
      type: String,
      required: true
    },

    vehicleType: {
      type: String,
      required: true
    },

    vehicleNumber: {
      type: String,
      required: true
    },

    isOnline: {
      type: Boolean,
      default: false
    },

    isAvailable: {
      type: Boolean,
      default: false
    },

    currentOrder: {
      type: Number,
      default: null
    },

    totalDeliveries: {
      type: Number,
      default: 0
    },

    status: {
      type: String,
      default: "approved"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Rider", riderSchema);
