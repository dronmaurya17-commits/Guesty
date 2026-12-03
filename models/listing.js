const mongoose = require("mongoose");
const Schema  = mongoose.Schema;

const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    image: {
        type: String,
        default: "https://img.freepik.com/premium-photo/luxury-hotel-exterior-view-night_604472-96016.jpg?w=2000",
        set: (v) => v===""? "https://img.freepik.com/premium-photo/luxury-hotel-exterior-view-night_604472-96016.jpg?w=2000":v
    },
    price: Number,
    location: String,
    country: String
});

const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing;