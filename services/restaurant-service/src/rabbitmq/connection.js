const amqp = require("amqplib");

let channel;
const EXCHANGE = "order_events_exchange";
const QUEUE = "restaurant_order_events";

const connectRabbitMQ = async (retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const connection = await amqp.connect(process.env.RABBITMQ_URL);
      channel = await connection.createChannel();

      await channel.assertExchange(EXCHANGE, "fanout", { durable: true });
      await channel.assertQueue(QUEUE, { durable: true });
      await channel.bindQueue(QUEUE, EXCHANGE, "");

      console.log("Restaurant Service connected to RabbitMQ");
      return true;
    } catch (error) {
      console.error(
        `RabbitMQ connection attempt ${attempt}/${retries} failed:`,
        error.message
      );
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }
  console.warn("Restaurant Service starting without RabbitMQ consumer.");
  return false;
};

const getChannel = () => channel;

module.exports = { connectRabbitMQ, getChannel, QUEUE };