//(1)Requiring things
const { log } = require("console");
const express = require("express");
const app = express();
const Listing = require("./models/listing")
const path = require('path');
const methodOverride = require("method-override")
const ejsMate = require('ejs-mate');
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema} = require("./schema.js");
//(1)** End of requiring thigs


//(2)Setting DB
const mongoose = require("mongoose");
const mongo_url = "mongodb://127.0.0.1:27017/Guesty";
main()
.then(()=> {
    console.log("Connected DB");
})
.catch((err)=> {
    console.log(err);
})

async function main(){
    await mongoose.connect(mongo_url);
}
//(2)** End of setting DB


//(3)Set View Engine
app.set('view engine','ejs');
//(8)Setting the path and converting json into js objects
app.set("views",path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")))
//(8)** endd 


//(4)Setting the route
app.get("/",(req,res)=>{
    res.send("Kyu abb fatt rahi!!")
})
//(4)** End of setting route


//(6)Creating route to test listing of objects 
//app.get("/testListing",async (req,res)=>{
//    let sampleListing = new Listing({
//        title: "My New Villa",
//        description: "By the waters",
//        price: "4500",
//        location: "Gua",
//        Country: "Thailand"
//    })
//    await sampleListing.save();
//    res.send("Successfull Testing");
//})
//(6)** end 

//(19)Validation for Schema(Middlewear) through JOI ab jo bhi error aaegya mostly vo joi hi bataega
const validateListing = (req,res,next) => {
    let {error} = listingSchema.validate(req.body);
    if(result.error){
        let errMsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errMsg)
    }else{
        next();
    }
}
//(19)**End of Joi as Middle Wear




//(7)Creating Actual Listings Route
app.get("/listings", async (req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index",{allListings});
})
//(7)**



//(10)Creating New route so that by cliking on the button we can create a new data
app.get("/listings/new",(req,res)=>{
    res.render("listings/new.ejs")
})
//(10)**


//(9)Creating the show route to showcase the data
app.get("/listings/:id",async (req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs", {listing});
})
//(9)**

//(11)Creating a post request route name Create route
app.post("/listings",validateListing,wrapAsync(async (req,res,next) =>{

    //Method_1:-using simple try and catch without wrapasync
   /* try {
        let listing = req.body.listing;
        const newListing = new Listing(listing);
        await newListing.save();
        res.redirect("/listings");
    } catch (err) {
        next(err);
    }*/

    //Method_2:-only checking agar req.body ke andar listing naam ki object nahi hai toh hum error throw karengye  
    /*if(!req.body.listing){
        throw new ExpressError(400,"Send Valid Data")
    }
    let listing = req.body.listing;
    const newListing = new Listing(listing);
    await newListing.save();
    res.redirect("/listings");*/

    //Method_3:-Using Joi
    /*let result = listingSchema.validate(req.body);
    if(result.error){
        throw new ExpressError(400, result.error)
    }
    const newListing = new Listing(listing);
    await newListing.save();
    res.redirect("/listings");*/

    //Method_4:-Using Joi as Middlewear helps for  efficeint format by creating a specific function of it  
    const newListing = new Listing(listing);
    await newListing.save();
    res.redirect("/listings");

})
)
//(11)**

//(12)Edit Route to edit the data
app.get("/listings/:id/edit",async (req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs",{ listing })
})
//(12)** End of Edit route

//(13)Update Route
app.put("/listings/:id",validateListing,async (req,res) => {

    //Method_1:-only checking agar req.body ke andar listing naam ki object nahi hai toh hum error throw karengye  
    /*if(!req.body.listing){
        throw new ExpressError(400,"Send Valid Data")
    }
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect(`/listings/${id}`);*/
    
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id, {...req.body.listing});
    res.redirect(`/listings/${id}`);
})
//(13)** End Update

//(14)Delete Route
app.delete("/listings/:id",async (req,res) => {
    let {id} = req.params;
    let deleted = await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
})
//(14)**Delete Route End

//(15)Error Handling Server Side
/*app.use((err,req,res,next)=> {
    res.send("Something Went Wrong");
})*/
//(15)**Server side Error handling ends

//(17)KIssi user ne aese route pe request bhejdi jo exist nahi karta tab hum saare uparwale routes pe check karengye agar humara route hume nahi mila toh hum finally ye wallah message and status display karva dengye
app.all('/{*splat}', (req, res, next) => {
  next(new ExpressError(404, 'Page Not Found'));
});
//(17)**Ends Message for all


//(16)Using Custome ExpressError to display the errors 
/*app.use((err,req,res,next)=> {
    let {statusCode = 500,message = "Something Went Wrong!!"} = err; //error se status code aur message nikalengye
    res.status(statusCode).send(message);
})*/
//(16)**Custome Errors ends

//(18)Using the Error.ejs to send the error
app.use((err,req,res,next)=> {
    let {statusCode = 500,message = "Something Went Wrong!!"} = err; //error se status code aur message nikalengye
    res.status(statusCode).render("error.ejs",{message});
})
//(18)** Ends

//(5)Set to listen
app.listen(8080);