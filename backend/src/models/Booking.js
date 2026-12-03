const mongoose = require('mongoose');

const ALLOWED_STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Completed'];
const ALLOWED_PAYMENT_STATUSES = ['Paid', 'Pending', 'Failed', 'Refunded'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ALLOWED_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    changedBy: {
      type: String,
      default: 'Admin',
      trim: true,
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    devoteeName: {
      type: String,
      required: [true, 'Devotee name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 20,
    },
    gotra: {
      type: String,
      default: '',
      trim: true,
      maxlength: 80,
    },
    address: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    pujaName: {
      type: String,
      required: [true, 'Puja name is required'],
      trim: true,
      maxlength: 150,
    },
    pujaDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled Puja date is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Booking amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    paymentStatus: {
      type: String,
      enum: ALLOWED_PAYMENT_STATUSES,
      default: 'Paid',
    },
    paymentMethod: {
      type: String,
      default: 'UPI',
      trim: true,
      maxlength: 60,
    },
    transactionReference: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    selectedOfferings: {
      type: [String],
      default: [],
    },
    specialInstructions: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ALLOWED_STATUSES,
      default: 'Pending',
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ scheduledDate: 1 });
bookingSchema.index({ devoteeName: 1 });
bookingSchema.index({ pujaName: 1 });
bookingSchema.index({ createdAt: -1 });

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = {
  Booking,
  ALLOWED_STATUSES,
  ALLOWED_PAYMENT_STATUSES,
};
