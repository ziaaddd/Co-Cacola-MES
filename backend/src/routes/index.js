const express = require("express");
const authRoutes = require("./authRoutes");
const factoryRoutes = require("./factoryRoutes");
const healthRoutes = require("./healthRoutes");
const lineRoutes = require("./lineRoutes");
const machineRoutes = require("./machineRoutes");
const reportRoutes = require("./reportRoutes");
const userRoutes = require("./userRoutes");
const { protect } = require("../middlewares/auth");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/health", healthRoutes);
router.use(protect);
router.use("/factories", factoryRoutes);
router.use("/lines", lineRoutes);
router.use("/machines", machineRoutes);
router.use("/users", userRoutes);
router.use("/reports", reportRoutes);

module.exports = router;
