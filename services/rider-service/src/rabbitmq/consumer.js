const { getChannel, QUEUE } = require("./connection");
const DeliveryRequest = require("../models/DeliveryRequest");

const startConsumer = () => {
  const channel = getChannel();
  if (!channel) throw new Error("RabbitMQ channel is not ready");

  channel.consume(QUEUE, async (message) => {
    if (!message) return;

    try {
      const event = JSON.parse(message.content.toString());

      if (event.type === "order.created") {
        await DeliveryRequest.updateOne(
          { orderId: event.orderId },
          {
            $setOnInsert: {
              orderId: event.orderId,
              restaurantId: String(event.restaurantId),
              items: event.items || [],
              totalAmount: Number(event.totalAmount),
              deliveryAddress: event.deliveryAddress,
              status: "pending",
            },
          },
          { upsert: true }
        );
        console.log("New delivery request saved for Order:", event.orderId);
      }

      channel.ack(message);
    } catch (error) {
      console.error("Rider event processing failed:", error.message);
      channel.nack(message, false, false);
    }
  });

  console.log("Rider Service listening for order events");
};

module.exports = startConsumer;