// import express
const express=require("express")

// import userController
const userController=require("./controllers/usercontroller")
const bookController=require("./controllers/bookController")
const rentController=require("./controllers/rentController")
const aiController=require("./controllers/aiController")
const feedbackController = require("./controllers/feedbackController");




// import middleware
const jwtMiddleware=require('./middleware/jwtMiddleware')
const multerConfig = require("./middleware/multerMiddleware")
const jwtAdminMiddleware = require("./middleware/jwtAdminMiddleware")

// instance
const route=new express.Router()


route.post("/register",userController.registerController)

route.post("/login",userController.loginController)

route.post("/google-login",userController.googleLoginController)

route.get("/home-books",bookController.getHomeBookController)




// .........admin.............

route.post("/add-book",jwtAdminMiddleware,multerConfig.array("uploadImg",3),bookController.addBookController)
// add booking
route.post("/add-booking",jwtMiddleware,rentController.createBooking)

// view tools of user
route.get("/my-rentals",jwtMiddleware,rentController.getMyBookings)


route.get("/all-books",jwtMiddleware,bookController.getAllBooks)

// path to get all books
route.get("/view-book/:id",bookController.getABook)

route.put("/user-profile-update",jwtMiddleware,multerConfig.single("profile"),userController.userUpdateProfileController)

// get current user profile
route.get("/user-profile", jwtMiddleware, userController.getUserProfile)

// path to get all user added books
route.get("/user-add-books",jwtMiddleware,bookController.getAllUserBooksController)

// path to get all user brought books
route.get("/user-brought-books",jwtMiddleware,bookController.getAllUserBroughtBooksController)

// make payment
route.put("/make-payment",jwtMiddleware,bookController.makePaymentController)

// get count
route.get("/tools-count",bookController.getToolCount)

// get user count
route.get("/users-count",userController.getUserCount)

route.post("/add-feed", jwtMiddleware, feedbackController.addFeedback);









// .........admin........

route.get("/admin-all-books",bookController.getAllAdminBooks)

// admin: view all bookings (optional query: ?userId=... or ?status=...)
route.get("/admin-all-bookings", jwtAdminMiddleware, rentController.getAllBookingsAdmin)

route.put("/approve-books",jwtAdminMiddleware,bookController.approveBookController)

route.get("/all-users",userController.getAllUsersController)

route.put("/admin-profile-update",jwtAdminMiddleware,multerConfig.single("profile"),userController.adminUpdateProfileController)

// path to delete a user tool
route.delete("/delete-user-book/:id",bookController.deleteABookController)

// 
route.delete("/delete-user/:id",userController.deleteAUserController)

// AI Chatbot Route
route.post("/chat",aiController.chatWithAI);

route.put(
  "/admin/bookings/:bookingId/return",
  jwtMiddleware,
  jwtAdminMiddleware,
  rentController.markBookingReturned
);

route.post(
  "/user/bookings/:bookingId/pay",
  jwtMiddleware,
  rentController.createCheckoutSession
);

route.put(
  "/user/bookings/:bookingId/payment-success",
  jwtMiddleware,
  rentController.markPaymentDone
);

route.get("/rentals-count", jwtAdminMiddleware, rentController.getTotalRentals);

route.get("/feedback-count", jwtAdminMiddleware, feedbackController.getTotalFeeds);

route.get("/all-feed", jwtMiddleware, feedbackController.getAllFeedbacks);

route.delete("/feedback/:id", jwtAdminMiddleware, feedbackController.deleteFeedback);





module.exports=route
