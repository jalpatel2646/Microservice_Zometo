
const express = require("express");
const Rider = require("../models/Rider");
const router = express.Router();
const auth = require("../middleware/auth");

const {
  registerRider,
  loginRider,
  getProfile,
  toggleOnline
} = require("../controllers/riderController");

// Register
router.post("/register", registerRider);

// Login
router.post("/login", loginRider);

// Protected routes
router.get("/profile", auth, getProfile);

router.patch("/online", auth, toggleOnline);

module.exports = router;
