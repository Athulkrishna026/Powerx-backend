const books = require("../models/bookModel");
const Users = require("../models/userModal");
const Booking = require("../models/rentingModel");

// exports.createBooking = async (req, res) => {
//   const { toolId, startDate, endDate } = req.body; // endDate optional now
//   let userId = req.userId; // from JWT middleware (may be undefined)
//   let userObj; // will hold the Users document to obtain username

//   // if middleware provides email in `req.payload`, resolve userId and keep user object
//   if (!userId && req.payload) {
//     try {
//       userObj = await Users.findOne({ email: req.payload });
//       if (userObj) userId = userObj._id;
//     } catch (e) {
//       console.error("Error finding user by payload email:", e);
//     }
//   }

//   if (!userId) {
//     return res.status(401).json({ message: "Unauthorized: user not found" });
//   }

//   try {
//     // If endDate provided, perform availability check and calculate price
//     let days = 0;
//     let totalAmount = 0;
//     let tool = null;

//     if (endDate) {
//       const existingBooking = await Booking.findOne({
//         toolId,
//         status: { $in: ["Pending", "Settled", "In Use"] },
//         $or: [
//           {
//             startDate: { $lte: endDate },
//             endDate: { $gte: startDate }
//           }
//         ]
//       });

//       if (existingBooking) {
//         return res.status(400).json("Tool not available for selected dates");
//       }

//       // calculate days and amount
//       days = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24) + 1;

//       tool = await books.findById(toolId);
//       if (!tool) {
//         return res.status(404).json("Tool not found");
//       }
//       const pricePerDay = tool.price;
//       totalAmount = days * pricePerDay;
//     } else {
//       // if endDate not provided, still fetch tool reference for later use
//       tool = await books.findById(toolId);
//       if (!tool) return res.status(404).json("Tool not found");
//     }

//     // ensure we have the user object to get username
//     if (!userObj) {
//       try {
//         userObj = await Users.findById(userId);
//       } catch (e) {
//         console.error('Error fetching user by id:', e);
//       }
//     }
//     const userName = userObj ? userObj.username : undefined;

//     // 4️⃣ Create booking
//     const newBooking = new Booking({
//       userId,
//       userName,
//       toolId,
//       startDate,
//       endDate: endDate || null,
//       totalDays: days,
//       totalAmount,
//       status: "In Use",
//     });

//     await newBooking.save();
//     // populate user `username` so response includes the user's name
//     const populatedBooking = await Booking.findById(newBooking._id).populate(
//       {
//         path: 'userId',
//         select: 'username'
//       }
//     );

//     res.status(201).json(populatedBooking);

//   } catch (err) {
//     console.error("createBooking error:", err);
//     res.status(500).json({ message: "Internal server error", error: err.message });
//   }
// };
const sendMail = require("../tools/sendMail");

exports.createBooking = async (req, res) => {
  const { toolId, startDate, endDate } = req.body;
  let userId = req.userId;
  let userObj;

  // 🔐 Resolve user from JWT payload
  if (!userId && req.payload) {
    userObj = await Users.findOne({ email: req.payload });
    if (userObj) userId = userObj._id;
  }

  if (!userId) {
    return res.status(401).json({ message: "Unauthorized: user not found" });
  }

  try {
    let days = 0;
    let totalAmount = 0;

    const tool = await books.findById(toolId);
    if (!tool) return res.status(404).json("Tool not found");

    // 📆 Date availability check
    if (endDate) {
      const existingBooking = await Booking.findOne({
        toolId,
        status: { $in: ["Pending", "Settled", "In Use"] },
        startDate: { $lte: endDate },
        endDate: { $gte: startDate },
      });

      if (existingBooking) {
        return res.status(400).json("Tool not available for selected dates");
      }

      days =
        (new Date(endDate) - new Date(startDate)) /
          (1000 * 60 * 60 * 24) +
        1;

      totalAmount = days * tool.price;
    }

    // 👤 Ensure user object
    if (!userObj) {
      userObj = await Users.findById(userId);
    }

    // ✅ CREATE BOOKING
    const newBooking = new Booking({
      userId,
      userName: userObj.username,
      userEmail: userObj.email, // ⭐ STORE EMAIL
      toolId,
      startDate,
      endDate: endDate || null,
      totalDays: days,
      totalAmount,
      status: "In Use",
    });

    await newBooking.save();

    // 📧 SEND EMAIL
    await sendMail({
  to: userObj.email,
  subject: "✅ Booking Confirmed | PowerX Tool Rentals",
  html: `
  <div style="
    margin:0;
    padding:0;
    background:#0f172a;
    font-family:Arial, Helvetica, sans-serif;
  ">
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:40px 10px;">

          <!-- MAIN CARD -->
          <table width="100%" cellpadding="0" cellspacing="0" style="
            max-width:600px;
            background:#ffffff;
            border-radius:16px;
            overflow:hidden;
            box-shadow:0 20px 40px rgba(0,0,0,0.25);
          ">

            <!-- HEADER -->
            <tr>
              <td style="
                background:linear-gradient(135deg,#2563eb,#4f46e5);
                padding:28px;
                text-align:center;
                color:#ffffff;
              ">
                <h1 style="margin:0;font-size:24px;letter-spacing:1px;">
                  PowerX
                </h1>
                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                  Premium Tool Rental Service
                </p>
              </td>
            </tr>

            <!-- CONTENT -->
            <tr>
              <td style="padding:32px;color:#111827;">
                <h2 style="
                  margin-top:0;
                  font-size:20px;
                  color:#1f2937;
                ">
                  Booking Confirmed ✅
                </h2>

                <p style="font-size:15px;line-height:1.6;">
                  Hello <b>${userObj.username}</b>,
                </p>

                <p style="font-size:15px;line-height:1.6;">
                  We’re happy to let you know that your booking has been
                  <b>successfully confirmed</b>. Below are your booking details:
                </p>

                <!-- DETAILS CARD -->
                <table width="100%" cellpadding="0" cellspacing="0" style="
                  background:#f9fafb;
                  border-radius:12px;
                  margin:24px 0;
                ">
                  <tr>
                    <td style="padding:18px;">
                      <p style="margin:8px 0;font-size:14px;">
                        <b>🔧 Tool:</b> ${tool.title}
                      </p>
                      <p style="margin:8px 0;font-size:14px;">
                        <b>📅 Start Date:</b> ${startDate}
                      </p>
                      <p style="margin:8px 0;font-size:14px;">
                        <b>📅 End Date:</b> ${endDate || "Open Rental"}
                      </p>
                      <p style="margin:8px 0;font-size:14px;">
                        <b>💰 Total Amount:</b>
                        <span style="color:#2563eb;font-weight:bold;">
                          ₹${totalAmount}
                        </span>
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="font-size:15px;line-height:1.6;">
                  Our team will ensure your tool is ready on time and in
                  excellent condition.
                </p>

                <!-- CTA -->
                <div style="text-align:center;margin:30px 0;">
                  <a href="#"
                    style="
                      background:linear-gradient(135deg,#2563eb,#4f46e5);
                      color:#ffffff;
                      padding:12px 26px;
                      border-radius:30px;
                      text-decoration:none;
                      font-size:14px;
                      font-weight:bold;
                      display:inline-block;
                    ">
                    View My Bookings
                  </a>
                </div>

                <p style="font-size:14px;color:#374151;">
                  Thank you for choosing <b>PowerX</b> 🙌  
                  <br />
                  We look forward to serving you again!
                </p>
              </td>
            </tr>

            <!-- FOOTER -->
            <tr>
              <td style="
                background:#f3f4f6;
                padding:18px;
                text-align:center;
                font-size:12px;
                color:#6b7280;
              ">
                © ${new Date().getFullYear()} PowerX Tool Rentals  
                <br />
                Reliable • Professional • Affordable
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>
  </div>
  `,
});


    res.status(201).json(newBooking);

  } catch (err) {
    console.error("createBooking error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};


exports.getMyBookings = async (req, res) => {
  try {
    let userId = req.userId;

    if (!userId && req.payload) {
      const user = await Users.findOne({ email: req.payload });
      if (user) userId = user._id;
    }

    if (!userId) {
      return res.status(401).json("Unauthorized");
    }

    const bookings = await Booking.find({ userId })
      .populate("toolId")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (err) {
    console.error("getMyBookings error:", err);
    res.status(500).json("Server error");
  }
};

// Admin: get all bookings, optionally filter by `userId` or `status`
exports.getAllBookingsAdmin = async (req, res) => {
  try {
    const { userId, status } = req.query;
    const filter = {};

    if (userId) filter.userId = userId;
    if (status) filter.status = status;

    const bookings = await Booking.find(filter)
      .populate({ path: 'userId', select: 'username email' })
      .populate({ path: 'toolId' })
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (err) {
    console.error('getAllBookingsAdmin error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.markBookingReturned = async (req, res) => {
  try {
    const { bookingId } = req.params;

    // admin may pass actual return date in body, otherwise use now
    const { returnDate } = req.body;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Only allow return if booking is active
    if (!["Approved", "In Use"].includes(booking.status)) {
      return res.status(400).json({
        message: `Cannot return booking with status: ${booking.status}`
      });
    }

    // set endDate to provided returnDate or now
    const actualEnd = returnDate ? new Date(returnDate) : new Date();
    booking.endDate = actualEnd;

    // compute days and totalAmount based on tool price
    const tool = await books.findById(booking.toolId);
    const pricePerDay = tool?.price || 0;
    const days = Math.ceil((new Date(booking.endDate) - new Date(booking.startDate)) / (1000 * 60 * 60 * 24)) + 1;
    booking.totalDays = days;
    booking.totalAmount = days * pricePerDay;

    booking.status = "Returned";
    booking.returnedAt = new Date();

    await booking.save();

    const updated = await Booking.findById(bookingId).populate('toolId').populate({ path: 'userId', select: 'username' });

    res.status(200).json({
      message: "Tool marked as returned successfully",
      booking: updated
    });

  } catch (err) {
    console.error("markBookingReturned error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


const stripe = require('stripe')(process.env.stripeKey)

exports.createCheckoutSession = async (req, res) => {
  try {
    const bookingId = req.params.bookingId || req.body.bookingId;

    const booking = await Booking.findById(bookingId)
      .populate("toolId")
      .populate("userId");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: booking.toolId.title
            },
            unit_amount: booking.totalAmount * 100 // paise
          },
          quantity: 1
        }
      ],
      success_url: `${process.env.FRONTEND_URL}/payment-success?bookingId=${booking._id}`,
      cancel_url: `${process.env.FRONTEND_URL}/payment-error`
    });

    res.status(200).json({ url: session.url });

  } catch (err) {
    console.error("Stripe error:", err);
    res.status(500).json({ message: "Stripe session failed" });
  }
};

exports.markPaymentDone = async (req, res) => {
  try {
    const { bookingId } = req.params;

    // 1️⃣ Update payment status
    const booking = await Booking.findByIdAndUpdate(
      bookingId,
      { status: "Payment Done" },
      { new: true }
    ).populate("toolId"); // populate tool details

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // 2️⃣ SEND EMAIL AFTER PAYMENT SUCCESS
    await sendMail({
      to: booking.userEmail,
      subject: "Payment Successful ✅",
      html: `<div style="
  margin:0;
  padding:0;
  background:#0f172a;
  font-family:Arial, Helvetica, sans-serif;
">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 10px;">

        <!-- MAIN CARD -->
        <table width="100%" cellpadding="0" cellspacing="0" style="
          max-width:600px;
          background:#ffffff;
          border-radius:16px;
          overflow:hidden;
          box-shadow:0 20px 40px rgba(0,0,0,0.25);
        ">

          <!-- HEADER -->
          <tr>
            <td style="
              background:linear-gradient(135deg,#2563eb,#4f46e5);
              padding:28px;
              text-align:center;
              color:#ffffff;
            ">
              <h1 style="margin:0;font-size:24px;letter-spacing:1px;">
                PowerX
              </h1>
              <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                Premium Tool Rental Service
              </p>
            </td>
          </tr>

          <!-- CONTENT -->
          <tr>
            <td style="padding:32px;color:#111827;">
              <h2 style="
                margin-top:0;
                font-size:20px;
                color:#1f2937;
              ">
                Payment Completed Successfully 💳✅
              </h2>

              <p style="font-size:15px;line-height:1.6;">
                Hello <b>${booking.userName}</b>,
              </p>

              <p style="font-size:15px;line-height:1.6;">
                We’re happy to inform you that your payment has been
                <b>successfully completed</b>. Below are your payment details:
              </p>

              <!-- DETAILS CARD -->
              <table width="100%" cellpadding="0" cellspacing="0" style="
                background:#f9fafb;
                border-radius:12px;
                margin:24px 0;
              ">
                <tr>
                  <td style="padding:18px;">
                    <p style="margin:8px 0;font-size:14px;">
                      <b>🔧 Tool:</b> ${booking.toolId.title}
                    </p>
                    <p style="margin:8px 0;font-size:14px;">
                      <b>📅 Start Date:</b>
                      ${new Date(booking.startDate).toDateString()}
                    </p>
                    <p style="margin:8px 0;font-size:14px;">
                      <b>📅 End Date:</b>
                      ${new Date(booking.endDate).toDateString()}
                    </p>
                    <p style="margin:8px 0;font-size:14px;">
                      <b>💰 Total Paid:</b>
                      <span style="color:#2563eb;font-weight:bold;">
                        ₹${booking.totalAmount}
                      </span>
                    </p>
                    <p style="margin:8px 0;font-size:14px;">
                      <b>📌 Status:</b>
                      <span style="color:#16a34a;font-weight:bold;">
                        ${booking.status}
                      </span>
                    </p>
                  </td>
                </tr>
              </table>

              <!-- CTA -->
              <div style="text-align:center;margin:30px 0;">
                <a href="#"
                  style="
                    background:linear-gradient(135deg,#2563eb,#4f46e5);
                    color:#ffffff;
                    padding:12px 26px;
                    border-radius:30px;
                    text-decoration:none;
                    font-size:14px;
                    font-weight:bold;
                    display:inline-block;
                  ">
                  View My Rentals
                </a>
              </div>

              <p style="font-size:14px;color:#374151;">
                Thank you for choosing <b>PowerX</b> 🙌  
                <br />
                We appreciate your trust in our service.
              </p>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="
              background:#f3f4f6;
              padding:18px;
              text-align:center;
              font-size:12px;
              color:#6b7280;
            ">
              © ${new Date().getFullYear()} PowerX Tool Rentals  
              <br />
              Reliable • Professional • Affordable
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</div>

      `,
    });

    res.status(200).json({
      message: "Payment completed & email sent",
      booking,
    });

  } catch (err) {
    console.error("Payment update failed:", err);
    res.status(500).json({ message: "Payment update failed" });
  }
};

exports.getTotalRentals = async (req, res) => {
  try {
    const count = await Booking.countDocuments();
    res.status(200).json({ count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to get rentals count" });
  }
};


