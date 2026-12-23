const { SendEmailCommand } = require("@aws-sdk/client-ses");
const { sesClient } = require("./sesClient");

const createSendEmailCommand = (toAddress, fromAddress) => {
  return new SendEmailCommand({
    Destination: {
      CcAddresses: [
      ],
      ToAddresses: [
        toAddress,
      ],
    },
    Message: {
      Body: {
        Html: {
          Charset: "UTF-8",
          Data: "<h1>This is HTML type body</h1>",
        },
        Text: {
          Charset: "UTF-8",
          Data: "This is text type body",
        },
      },
      Subject: {
        Charset: "UTF-8",
        Data: "Heelo from DevTInder",
      },
    },
    Source: fromAddress,
    ReplyToAddresses: [
      /* more items */
    ],
  });
};

const run = async () => {
  const sendEmailCommand = createSendEmailCommand(
    "sarthakssp13@gmail.com",
    "sarthak@devtinder.life",
  );

  try {
    return await sesClient.send(sendEmailCommand);
  } catch (caught) {
    if (caught instanceof Error && caught.name === "MessageRejected") {
      /** @type { import('@aws-sdk/client-ses').MessageRejected} */
      const messageRejectedError = caught;
      console.log(messageRejectedError)
      return messageRejectedError;
    }
    throw caught;
  }
};

module.exports = { run }