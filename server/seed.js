require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  { name: 'Blue T-Shirt', price: 499, category: 'men', stock: 20, image: 'https://picsum.photos/id/1011/300' },
  { name: 'Running Shoes', price: 1999, category: 'footwear', stock: 15, image: 'https://picsum.photos/id/21/300' },
  { name: 'Leather Wallet', price: 799, category: 'accessories', stock: 30, image: 'https://picsum.photos/id/30/300' },
  { name: 'Floral Dress', price: 1299, category: 'women', stock: 12, image: 'https://picsum.photos/id/64/300' },
  { name: 'Wrist Watch', price: 2499, category: 'accessories', stock: 8, image: 'https://picsum.photos/id/175/300' },
  { name: 'Denim Jeans', price: 1499, category: 'men', stock: 25, image: 'https://picsum.photos/id/119/300' },
];

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log('Seeded', products.length, 'products');
    process.exit();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });