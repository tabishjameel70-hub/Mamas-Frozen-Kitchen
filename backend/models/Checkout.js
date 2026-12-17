const mongoose = require('mongoose');

const checkoutSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true, // e.g., "MFK-10482"
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    customer: {
      fullName: {
        type: String,
        required: [true, 'Full name is required'],
        trim: true,
        maxlength: [80, 'Name cannot exceed 80 characters'],
      },
      phone: {
        type: String,
        required: [true, 'Pakistani mobile number is required'],
        trim: true,
        match: [
          /^(\+92|0)?3[0-9]{9}$/,
          'Please enter a valid Pakistani mobile number (e.g. 03001234567)',
        ],
      },
      whatsapp: {
        type: String,
        trim: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },
    },
    shippingAddress: {
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
      },
      area: {
        type: String,
        required: [true, 'Area / Sector / Town is required (e.g. DHA Phase 6, Gulshan-e-Iqbal)'],
        trim: true,
      },
      streetAddress: {
        type: String,
        required: [true, 'House / Flat / Street address is required'],
        trim: true,
      },
      nearestLandmark: {
        type: String,
        trim: true, // Crucial for riders in Pakistan (e.g., "Near Al-Madina Masjid")
      },
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'product',
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        image: {
          type: String,
        },
      },
    ],
    pricing: {
      subtotal: {
        type: Number,
        required: true,
      },
      deliveryFee: {
        type: Number,
        required: true,
        default: 150,
      },
      totalAmount: {
        type: Number,
        required: true,
      },
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'JazzCash', 'EasyPaisa', 'BankTransfer'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Failed'],
      default: 'Pending',
    },
    paymentDetails: {
      accountNumber: {
        type: String,
        trim: true,
        default: '',
      },
      accountTitle: {
        type: String,
        trim: true,
        default: '',
      },
      receiptStatus: {
        type: String,
        enum: ['Pending Verification', 'Received', 'Wrong / Not Received'],
        default: 'Pending Verification',
      },
      receiptImage: {
        type: String,
        default: '',
      },
    },
    orderNotes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
    },
    orderStatus: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

const CheckoutModel = mongoose.model('checkout', checkoutSchema);
module.exports = CheckoutModel;