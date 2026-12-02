// const {
//   getChannel,
//   QUEUE
// } = require("./connection");

// const publishOrderEvent = (event) => {
//   const channel = getChannel();

//   if (!channel) {
//     throw new Error(
//       "RabbitMQ channel is not ready"
//     );
//   }

//   channel.sendToQueue(
//     QUEUE,
//     Buffer.from(
//       JSON.stringify(event)
//     ),
//     {
//       persistent: true
//     }
//   );

//   console.log(
//     "RabbitMQ event published:",
//     event.type
//   );
// };

// module.exports =
//   publishOrderEvent;
const { getChannel, Queue } = require("./connection");
const publishOrderEvent = (event) => {
  const channel = getChannel();
  if (!channel) {
    throw new Error("RabbitMQ channel is not ready");
  }
  channel.sendToQueue(
    Queue, Buffer.from(JSON.stringify(event)
    ),
    {
      persistent: true
    }
  );
  console.log("RabbitMq EVENT PUBLISH:", event.type);
};

module.export = publishOrderEvent;