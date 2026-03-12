const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("Connected to MongoDB"))
.catch(err => console.log(err));

/* PRODUCT SCHEMA */

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  productCode: { type: String, required: true, unique: true },
  category: { type: String, required: true },
  supplierName: { type: String, required: true },
  quantityInStock: { type: Number, required: true },
  reorderLevel: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  manufactureDate: { type: Date, required: true },
  productType: { type: String, enum: ["Perishable", "Non-Perishable"], required: true },
  status: { type: String, enum: ["Available", "Out of Stock"], required: true }
});

const Product = mongoose.model("Product", productSchema);

/* ROOT ROUTE */

app.get("/", (req,res)=>{
  res.send("Inventory API Running");
});

/* ADD PRODUCT */

app.post("/products", async (req,res)=>{
  try{
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  }catch(err){
    res.status(400).json({error:err.message});
  }
});

/* VIEW ALL PRODUCTS */

app.get("/products", async (req,res)=>{
  try{
    const products = await Product.find();
    res.json(products);
  }catch(err){
    res.status(500).json({error:err.message});
  }
});

/* SEARCH PRODUCT BY NAME OR CATEGORY */

app.get("/products/search", async (req,res)=>{ 
    try{ const {name, category} = req.query; 
    const products = await Product.find({
         $or:[ {productName: name},
             {category: category} 
            ] 
        });
     res.json(products); }catch(err){ res.status(500).json({error:err.message}); } });

/* GET PRODUCT BY ID */

app.get("/products/:id", async (req,res)=>{
  try{
    const product = await Product.findById(req.params.id);

    if(!product){
      return res.status(404).json({error:"Product not found"});
    }

    res.json(product);

  }catch(err){
    res.status(400).json({error:err.message});
  }
});

/* UPDATE PRODUCT */

app.put("/products/:id", async (req,res)=>{
  try{

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true}
    );

    if(!product){
      return res.status(404).json({error:"Product not found"});
    }

    res.json(product);

  }catch(err){
    res.status(500).json({error:err.message});
  }
});

/* DELETE PRODUCT */

app.delete("/products/:id", async (req,res)=>{
  try{

    const product = await Product.findByIdAndDelete(req.params.id);

    if(!product){
      return res.status(404).json({error:"Product not found"});
    }

    res.json({message:"Product deleted successfully"});

  }catch(err){
    res.status(500).json({error:err.message});
  }
});

/* SERVER */

app.listen(process.env.PORT || 5000, ()=>{
  console.log("Server running");
});