const Rider = require("../models/Rider");
const DeliveryRequest = require("../models/DeliveryRequest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER RIDER
const registerRider = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      vehicleType,
      vehicleNumber
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !password ||
      !vehicleType ||
      !vehicleNumber
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const existingRider = await Rider.findOne({ email });

    if (existingRider) {
      return res.status(409).json({
        message: "Rider already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const rider = await Rider.create({
      name,
      email,
      phone,
      password: hashedPassword,
      vehicleType,
      vehicleNumber
    });

    res.status(201).json({
      message: "Rider registered successfully",
      rider
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// LOGIN RIDER
const loginRider = async (req, res) => {
  try {
    const { email, password } = req.body;

    const rider = await Rider.findOne({ email });

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    const isMatch = await bcrypt.compare(password, rider.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid password"
      });
    }

    const token = jwt.sign(
      {
        id: rider._id,
        email: rider.email,
        role: "rider"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.json({
      message: "Login successful",
      token
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET RIDER PROFILE
const getProfile = async (req, res) => {
  try {
    const rider = await Rider.findById(req.rider.id).select("-password");

    res.json({
      rider
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// ONLINE / OFFLINE
const toggleOnline = async (req, res) => {
  try {
    const rider = await Rider.findById(req.rider.id);

    if (!rider) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    rider.isOnline = req.body.isOnline;
    rider.isAvailable = req.body.isOnline;

    await rider.save();

    res.json({
      message: rider.isOnline
        ? "Rider is now online"
        : "Rider is now offline",
      isOnline: rider.isOnline
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// GET PENDING & MY ACTIVE DELIVERY REQUESTS
const getDeliveryRequests = async (req, res) => {
  try {
    const rider = await Rider.findById(req.rider.id);
    if (!rider) return res.status(404).json({ message: "Rider not found" });

    const pending = rider.isOnline
      ? await DeliveryRequest.find({ status: "pending" }).sort({ createdAt: -1 })
      : [];

    const myActive = await DeliveryRequest.find({
      riderId: req.rider.id,
      status: "accepted",
    }).sort({ updatedAt: -1 });

    res.json({ pending, myActive });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ACCEPT DELIVERY REQUEST
const acceptDeliveryRequest = async (req, res) => {
  try {
    const updated = await DeliveryRequest.findOneAndUpdate(
      { _id: req.params.id, status: "pending" },
      { status: "accepted", riderId: req.rider.id },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        message: "Request already accepted by another rider or not found",
      });
    }

    res.json({ message: "Delivery accepted", request: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// MARK DELIVERED
const completeDeliveryRequest = async (req, res) => {
  try {
    const updated = await DeliveryRequest.findOneAndUpdate(
      { _id: req.params.id, riderId: req.rider.id, status: "accepted" },
      { status: "delivered" },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Active delivery not found" });
    }

    res.json({ message: "Order marked as delivered", request: updated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerRider,
  loginRider,
  getProfile,
  toggleOnline,
  getDeliveryRequests,
  acceptDeliveryRequest,
  completeDeliveryRequest,
};
