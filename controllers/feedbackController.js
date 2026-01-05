const Feedback = require("../models/feedbackModel");
const Users = require("../models/userModal");

exports.addFeedback = async (req, res) => {
  try {
    const email = req.payload; // from JWT middleware
    const { rating, message, bookingId } = req.body;

    if (!rating || !message) {
      return res.status(400).json("Rating and message are required");
    }

    // Find user by email to get userId
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(404).json("User not found");
    }

    const newFeedback = new Feedback({
      userId: user._id,
      username: user.username,
      bookingId,
      rating,
      message,
    });

    await newFeedback.save();

    res.status(201).json({
      message: "Feedback submitted successfully",
      feedback: newFeedback,
    });
  } catch (err) {
    res.status(500).json("Feedback submission failed");
  }
};

exports.getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate("userId", "username email")
      .populate("bookingId", "toolName status")
      .sort({ createdAt: -1 });

    res.status(200).json(feedbacks);
  } catch (err) {
    res.status(500).json("Failed to fetch feedbacks");
  }
};

/* =========================
   DELETE FEEDBACK (ADMIN)
========================= */
exports.deleteFeedback = async (req, res) => {
  try {
    const { id } = req.params; // feedbackId

    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json("Feedback not found");
    }

    await Feedback.findByIdAndDelete(id);

    res.status(200).json({
      message: "Feedback deleted successfully",
    });
  } catch (err) {
    res.status(500).json("Failed to delete feedback");
  }
};

exports.getTotalFeeds = async (req, res) => {
  try {
    const count = await Feedback.countDocuments();
    res.status(200).json({ count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to get feedback count" });
  }
};

