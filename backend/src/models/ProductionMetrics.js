const mongoose = require("mongoose");

const nonNegative = { type: Number, min: 0, default: 0 };
const percentage = { type: Number, min: 0, max: 100, default: 0 };

/**
 * @typedef {Object} ProductionMetricsRecord
 * @property {mongoose.Types.ObjectId} lineId
 * @property {mongoose.Types.ObjectId} factoryId
 * @property {Date} timestamp
 * @property {string} [sku] Product SKU being produced in this hour (matches Planning.productSKU).
 * @property {{ bottles: number, packs: number, pallets: number }} productionVolume
 * @property {{ actual: number, target: number }} speed
 * @property {{ avg: number, min: number, max: number }} cycleTime
 * @property {{ overall: number, availability: number, performance: number, quality: number }} oee Percentages from 0 to 100.
 * @property {{ breakdown: number, cleansing: number, changeover: number, idle: number, minorStops: number, speedLoss: number, qualityLoss: number }} lossTree Minutes lost in the period.
 * @property {{ energyPerLiter: number, energyPerBottle: number, waterPerLiter: number, waterPerBottle: number }} usageKpi
 * @property {{ kWh: number, powerFactor: number }} power Energy used in the period and power factor (0 to 1).
 * @property {number} uptimeMinutes Minutes the line was ON. OFF = period length - uptimeMinutes.
 * @property {number} mtbf Mean time between failures in hours.
 * @property {Array<{ status: string, startedAt: Date, endedAt?: Date, reason?: string }>} statusTimeline
 */

const statusEventSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ["running", "stopped", "maintenance", "faulty", "idle"],
    },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, default: null },
    reason: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { _id: false },
);

const productionMetricsSchema = new mongoose.Schema(
  {
    lineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Line",
      required: true,
    },
    factoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Factory",
      required: true,
    },
    timestamp: { type: Date, required: true, default: Date.now },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 64,
      default: "",
    },
    productionVolume: {
      bottles: nonNegative,
      packs: nonNegative,
      pallets: nonNegative,
    },
    speed: { actual: nonNegative, target: nonNegative },
    cycleTime: {
      avg: nonNegative,
      min: nonNegative,
      max: nonNegative,
    },
    oee: {
      overall: percentage,
      availability: percentage,
      performance: percentage,
      quality: percentage,
    },
    lossTree: {
      breakdown: nonNegative,
      cleansing: nonNegative,
      changeover: nonNegative,
      idle: nonNegative,
      minorStops: nonNegative,
      speedLoss: nonNegative,
      qualityLoss: nonNegative,
    },
    usageKpi: {
      energyPerLiter: nonNegative,
      energyPerBottle: nonNegative,
      waterPerLiter: nonNegative,
      waterPerBottle: nonNegative,
    },
    power: {
      kWh: nonNegative,
      powerFactor: { type: Number, min: 0, max: 1, default: 0 },
    },
    uptimeMinutes: nonNegative,
    mtbf: nonNegative,
    statusTimeline: { type: [statusEventSchema], default: [] },
  },
  { timestamps: true },
);

productionMetricsSchema.index({ factoryId: 1, timestamp: -1 });
productionMetricsSchema.index({ lineId: 1, timestamp: -1 });
productionMetricsSchema.index({ factoryId: 1, sku: 1, timestamp: -1 });

module.exports =
  mongoose.models.ProductionMetrics ||
  mongoose.model("ProductionMetrics", productionMetricsSchema);
