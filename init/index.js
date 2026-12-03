//We are writing the logic of Init in the index.js file
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/Guesty";

main()
  .then(() => {
    console.log("Connected to DB");
    return initDB(); 
  })
  .then(() => {
    console.log("Data was initialized successfully!");
    mongoose.connection.close(); 
  })
  .catch((err) => {
    console.log("Initialization Error:", err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});
  await Listing.insertMany(initData.data);
};