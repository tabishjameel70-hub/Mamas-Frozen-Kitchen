const mongoose = require('mongoose');
const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    productImages: [{ type: String }],
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Samosas',
        'Rolls',
        'Kebabs',
        'Nuggets',
        'Cutlets',
        'Cheese Balls',
        'Strips',
        'Combo Deals',
      ],
      required: true,
      index: true,
    },
    packInfo: {
      piecesPerPack: {
        type: Number,
        required: true, // e.g., 12 pieces
      },
      weightGrams: {
        type: Number, // e.g., 500g
      },
    },
    isAvailable: {
      type: Boolean,
      default: true, // Toggle out-of-stock or seasonal items without deleting them
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate URL-friendly slug from name before saving
productSchema.index({ user: 1, status: 1 });
const productModel = mongoose.model("product", productSchema);
module.exports = productModel;