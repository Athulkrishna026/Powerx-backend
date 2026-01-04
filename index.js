require("dotenv").config();
require("./dBconnection");

const express = require("express");
const cors = require("cors");

const route = require("./routes");

const bookStoreServer = express();

bookStoreServer.use(cors());
bookStoreServer.use(express.json());

bookStoreServer.use("/uploads", express.static("./uploads"));

bookStoreServer.use(route);

const PORT = process.env.PORT || 4000;

bookStoreServer.listen(PORT, () => {
  console.log(`Server running in ${PORT}`);
});

bookStoreServer.get("/", (req, res) => {
  res.status(200).send("<h1>Server started......</h1>");
});

console.log(process.env.EMAIL_USER);

