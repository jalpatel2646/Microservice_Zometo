require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const { connectRabbitMQ } = require("./rabbitmq/connection");
const startConsumer = require("./rabbitmq/consumer");
const riderRoutes = require("./routes/riderRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ service: "rider-service", status: "OK" });
});

app.use("/api/riders", riderRoutes);

const PORT = process.env.PORT || 5003;

const startServer = async () => {
  await connectDB();
  await connectRabbitMQ();
  startConsumer();

  app.listen(PORT, () => {
    console.log(`Rider Service running on port ${PORT}`);
  });
};

startServer();