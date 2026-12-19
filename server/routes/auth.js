const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = require('../middleware/auth');
const router = express.Router();

const sign = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const send = (user, res, status = 200) =>
  res.status(status).json({
    token: sign(user._id),
    user: { id: user._id, name: user.name, email: user.email },
  });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });
    send(await User.create({ name, email, password }), res, 201);
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    send(user, res);
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, (req, res) => res.json(req.user));

module.exports = router;