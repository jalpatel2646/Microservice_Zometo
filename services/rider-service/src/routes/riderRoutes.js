const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");

const {
  registerRider,
  loginRider,
  getProfile,
  toggleOnline,
  getDeliveryRequests,
  acceptDeliveryRequest,
  completeDeliveryRequest,
} = require("../controllers/riderController");

router.post("/register", registerRider);
router.post("/login", loginRider);

router.get("/profile", auth, getProfile);
router.patch("/online", auth, toggleOnline);

router.get("/requests", auth, getDeliveryRequests);
router.post("/requests/:id/accept", auth, acceptDeliveryRequest);
router.post("/requests/:id/deliver", auth, completeDeliveryRequest);

module.exports = router;