const mongoose = require("mongoose");

const deliveryRequestSchema = new mongoose.Schema(
  {
    orderId: { type: Number, required: true, unique: true },
    restaurantId: { type: String, required: true },
    items: { type: Array, default: [] },
    totalAmount: { type: Number, required: true },
    deliveryAddress: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "delivered"],
      default: "pending",
    },
    riderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rider",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DeliveryRequest", deliveryRequestSchema);