const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const protect = require('../middleware/auth');
const router = express.Router();

router.post('/', protect, async (req, res, next) => {
  try {
    const { items, address } = req.body;
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: 'Cart is empty' });

    const orderItems = [];
    let total = 0;
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product)
        return res.status(404).json({ message: 'Product not found' });
      if (!item.quantity || item.quantity < 1)
        return res.status(400).json({ message: 'Invalid quantity' });
      if (product.stock < item.quantity)
        return res.status(400).json({ message: `Not enough stock for ${product.name}` });

      product.stock -= item.quantity;
      await product.save();
      total += product.price * item.quantity;
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      total,
      address,
    });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

router.get('/my', protect, async (req, res, next) => {
  try {
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
});

module.exports = router;