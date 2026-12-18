const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectToDB = require('../config/db');
const productModel = require('../models/product');
const Admin = require('../models/Admin');
const Cart = require('../models/Cart');
const CheckoutModel = require('../models/Checkout');
const isAdmin = require('../middleware/checkAdmin');

const app = express();
const port = process.env.PORT || 3000;

const normalizeOrigin = (url = '') => url.trim().replace(/\/+$/, '');

const envOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    'http://localhost:5173',
    'https://www.mamasfoodkitchen.store',
    'https://mamasfoodkitchen.store',
    'https://frontend-jzk5.vercel.app',
    ...envOrigins,
  ].map(normalizeOrigin))
);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
      return callback(null, true);
    }
    return callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'session-id'],
};

const formatPKPhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits.startsWith('92') ? digits : `92${digits}`;
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure DB connection per request (safe for serverless & local)
app.use(async (req, res, next) => {
  try {
    await connectToDB();
    next();
  } catch (error) {
    console.error('Database connection failed:', error);
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable',
    });
  }
});

app.get('/', (req, res) => {
  res.status(200).json({ ok: true, service: "Mama's Frozen Kitchen API" });
});

app.get('/api/products', async (req, res) => {
  try {
    const products = await productModel.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message,
    });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }
    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('GET SINGLE PRODUCT ERROR:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product details',
    });
  }
});

app.post('/api/post-product', isAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      isAvailable,
      packInfo,
      productImages,
    } = req.body;

    if (!title || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, category, and price are required.',
      });
    }

    const newProduct = await productModel.create({
      title: title.trim(),
      description: description?.trim() || '',
      category,
      price: Number(price),
      isAvailable: isAvailable ?? true,
      packInfo: {
        piecesPerPack: Number(packInfo?.piecesPerPack || 0),
        weightGrams: Number(packInfo?.weightGrams || 0),
      },
      productImages: Array.isArray(productImages) ? productImages : [],
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct,
    });
  } catch (error) {
    console.error('POST PRODUCT ERROR:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create product',
    });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
  const password = req.body.password ? req.body.password.trim() : '';

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ success: false, message: 'Account disabled.' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.MONGO_JWT,
      { expiresIn: '12h' }
    );

    res.cookie('superAdminToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
    });
  } catch (error) {
    console.error('SERVER ERROR:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

app.get('/api/admin-products', isAdmin, async (req, res) => {
  try {
    const products = await productModel.find({}).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (err) {
    console.error('Error fetching admin products:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: err.message,
    });
  }
});

app.get('/api/cart-product', async (req, res) => {
  try {
    const sessionId = req.headers['session-id'];
    const cart = await Cart.findOne({ sessionId }).populate('items.productId');
    return res.status(200).json({
      success: true,
      data: cart ? cart.items : [],
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch cart' });
  }
});

app.post('/api/cart-product/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const sessionId = req.headers['session-id'];
    const delta = Number(req.body.quantity ?? 1);

    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID missing' });
    }
    if (Number.isNaN(delta) || delta === 0) {
      return res.status(400).json({ success: false, message: 'Invalid quantity change' });
    }

    const product = await productModel.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    let cart = await Cart.findOne({ sessionId });
    if (!cart) {
      cart = new Cart({ sessionId, items: [] });
    }

    const itemIndex = cart.items.findIndex((item) => item.productId.toString() === productId);
    const currentQuantityInCart = itemIndex > -1 ? cart.items[itemIndex].quantity : 0;
    const requestedQuantity = currentQuantityInCart + delta;

    if (delta > 0 && (product.stockQuantity <= 0 || requestedQuantity > product.stockQuantity)) {
      return res.status(400).json({
        success: false,
        message: `You cannot add more. Only ${product.stockQuantity} left in stock.`,
      });
    }

    if (requestedQuantity < 1) {
      if (itemIndex > -1) {
        cart.items.splice(itemIndex, 1);
      }
    } else if (itemIndex > -1) {
      cart.items[itemIndex].quantity = requestedQuantity;
    } else {
      cart.items.push({ productId, quantity: requestedQuantity });
    }

    await cart.save();
    res.status(200).json({ success: true, message: 'Cart updated' });
  } catch (error) {
    console.error('SERVER ERROR:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/checkout', async (req, res) => {
  try {
    const sessionId = req.headers['session-id'];
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID missing' });
    }

    const { customer, shippingAddress, paymentMethod, paymentDetails, orderNotes } = req.body;

    if (!customer || !shippingAddress) {
      return res.status(400).json({
        success: false,
        message: 'Customer and shipping address details are required',
      });
    }

    if (paymentMethod === 'EasyPaisa' && !paymentDetails?.receiptImage) {
      return res.status(400).json({
        success: false,
        message: 'EasyPaisa TID receipt image is required',
      });
    }

    const cart = await Cart.findOne({ sessionId }).populate('items.productId');
    const validItems = cart ? cart.items.filter((i) => i.productId !== null) : [];

    if (!validItems.length) {
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    const orderItems = validItems.map((item) => ({
      productId: item.productId._id,
      title: item.productId.title,
      price: item.productId.price,
      quantity: item.quantity,
      image: item.productId.productImages?.[0] || '',
    }));

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = 0;
    const totalAmount = subtotal;
    const orderNumber = `MFK-${Math.floor(10000 + Math.random() * 90000)}`;

    const normalizedPaymentMethod = paymentMethod || 'COD';
    const normalizedPaymentDetails =
      normalizedPaymentMethod === 'EasyPaisa'
        ? {
            accountNumber: paymentDetails?.accountNumber || '03150820612',
            accountTitle: paymentDetails?.accountTitle || 'Shazma Shakir',
            receiptStatus: paymentDetails?.receiptStatus || 'Pending Verification',
            receiptImage: paymentDetails?.receiptImage || '',
          }
        : undefined;

    const newOrder = await CheckoutModel.create({
      orderNumber,
      sessionId,
      customer,
      shippingAddress,
      items: orderItems,
      pricing: { subtotal, deliveryFee, totalAmount },
      paymentMethod: normalizedPaymentMethod,
      ...(normalizedPaymentDetails ? { paymentDetails: normalizedPaymentDetails } : {}),
      orderNotes,
    });

    await Cart.deleteOne({ sessionId });

    // Automatic WhatsApp notification via Meta Cloud API (when configured)
    try {
      const targetNumber = customer?.whatsapp || customer?.phone;
      if (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID && targetNumber) {
        const customerPhone = formatPKPhone(targetNumber);
        const itemSummary = orderItems.map((i) => `${i.title} (x${i.quantity})`).join(', ');

        const waRes = await fetch(
          `https://graph.facebook.com/v25.0/${process.env.WHATSAPP_PHONE_ID}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: customerPhone,
              type: 'template',
              template: {
                name: 'order_confirmation',
                language: { code: 'en' },
                components: [
                  {
                    type: 'body',
                    parameters: [
                      { type: 'text', text: customer.fullName },
                      { type: 'text', text: orderNumber },
                      { type: 'text', text: itemSummary },
                      { type: 'text', text: `Rs. ${totalAmount}` },
                    ],
                  },
                ],
              },
            }),
          }
        );

        const waData = await waRes.json();
        if (!waRes.ok) {
          console.error('WhatsApp API error:', waData);
        }
      }
    } catch (waErr) {
      console.error('WhatsApp notification failed:', waErr.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: newOrder,
    });
  } catch (error) {
    console.error('CHECKOUT ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to place order',
    });
  }
});

app.get('/api/admin/orders', isAdmin, async (req, res) => {
  try {
    const orders = await CheckoutModel.find({}).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('FETCH ORDERS ERROR:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
});

app.patch('/api/admin/orders/:id', isAdmin, async (req, res) => {
  try {
    const { orderStatus, paymentStatus, paymentDetails } = req.body;
    const updateFields = {};
    if (orderStatus) updateFields.orderStatus = orderStatus;
    if (paymentStatus) updateFields.paymentStatus = paymentStatus;
    if (paymentDetails) {
      if (paymentDetails.receiptStatus !== undefined) {
        updateFields['paymentDetails.receiptStatus'] = paymentDetails.receiptStatus;
      }
      if (paymentDetails.accountNumber !== undefined) {
        updateFields['paymentDetails.accountNumber'] = paymentDetails.accountNumber;
      }
      if (paymentDetails.accountTitle !== undefined) {
        updateFields['paymentDetails.accountTitle'] = paymentDetails.accountTitle;
      }
      if (paymentDetails.receiptImage !== undefined) {
        updateFields['paymentDetails.receiptImage'] = paymentDetails.receiptImage;
      }
    }

    const updatedOrder = await CheckoutModel.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.status(200).json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error('UPDATE ORDER ERROR:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/admin/products/:id', isAdmin, async (req, res) => {
  try {
    const { title, description, category, price, isAvailable, packInfo, productImages } = req.body;

    const updatedProduct = await productModel.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        category,
        price: Number(price),
        isAvailable,
        packInfo,
        productImages,
      },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ success: true, product: updatedProduct });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/admin-page', isAdmin, async (req, res) => {
  try {
    const admin = await Admin.findOne({ email: req.admin.email }).select('-password');
    if (!admin) {
      return res.status(401).json({
        message: 'Admin not found',
        data: [],
        success: false,
      });
    }
    res.status(200).json({
      message: 'Admin details fetched',
      success: true,
      data: admin,
    });
  } catch (error) {
    console.error('Admin details loading error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get Admin details. Please check the data.',
      error: error.message,
    });
  }
});

app.put('/api/change-password', isAdmin, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword || typeof oldPassword !== 'string' || typeof newPassword !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Both current and new passwords are required.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    if (oldPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password.',
      });
    }

    const admin = await Admin.findById(req.admin._id).select('+password');
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin account not found.',
      });
    }

    const isMatch = await admin.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid current password.',
      });
    }

    admin.password = newPassword;
    await admin.save();

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    console.error('CHANGE PASSWORD ERROR:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update password.',
    });
  }
});

if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server running locally on http://localhost:${port}`);
  });
}

module.exports = app;