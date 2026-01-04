const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "users",
    required: true
  },
  userName: {
    type: String
  },
  userEmail: {          // ✅ ADD THIS
      type: String,
      required: true,
    },
  toolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "books",
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  totalDays: Number,
  totalAmount: Number,
  status: {
    type: String,
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("bookings", bookingSchema);
