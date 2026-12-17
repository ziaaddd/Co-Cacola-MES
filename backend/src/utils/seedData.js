"use strict";
require("dotenv").config();
const configureDnsServers = require("../config/dns");

/**
 * Populates MongoDB (Atlas) with realistic sample data for the MES dashboard:
 *   Factories -> Lines -> Machines -> Users -> ProductionMetrics (hourly)
 *   -> Planning -> Reports
 *
 * Key properties
 *  - Idempotent: wipes the 7 MES collections, then re-inserts everything.
 *  - Deterministic: faker is re-seeded per (line, hour), so the same line and
 *    the same hour always produce the same numbers, on every run.
 *  - Consistent: OEE = A x P x Q, lossTree minutes add up to (1 - availability)
 *    x time, and the embedded statusTimeline covers each hour with no gaps.
 */

const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

// Adjust this path if your models live somewhere else.
const MODELS_DIR = "../models";
const User = require(`${MODELS_DIR}/User`);
const Factory = require(`${MODELS_DIR}/Factory`);
const Line = require(`${MODELS_DIR}/Line`);
const Machine = require(`${MODELS_DIR}/Machine`);
const Planning = require(`${MODELS_DIR}/Planning`);
const ProductionMetrics = require(`${MODELS_DIR}/ProductionMetrics`);
const Report = require(`${MODELS_DIR}/Report`);

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const SEED = 42;
const HISTORY_DAYS = 7; // covers Today + Yesterday + Last Week
const BATCH_SIZE = 500;
const DEFAULT_PASSWORD = "Test@1234"; // hashed by the User model's pre-save hook
const HOUR_MS = 60 * 60 * 1000;
const BOTTLES_PER_PACK = 24;
const PACKS_PER_PALLET = 60;
const DOWN_HOURS = 3; // how many recent hours a non-active line shows as down
const PLAN_BLOCK_HOURS = 12; // length of one Planning block (also decides which SKU is running)

/**
 * Line templates. designedSpeed is in bottles/hour . volumeL is only used to turn "per liter"
 * usage KPIs into "per bottle".
 */
const LINE_TYPES = {
  glass: {
    label: "Glass Bottles",
    designedSpeed: 4000,
    volumeL: 0.33,
    machines: ["filler", "capper", "labeler", "packer", "conveyor"],
    skus: ["COKE-330ML-GLASS", "SPRITE-330ML-GLASS", "FANTA-330ML-GLASS"],
  },
  pet: {
    label: "PET Bottles",
    designedSpeed: 5000,
    volumeL: 0.5,
    machines: ["blower", "filler", "capper", "labeler", "packer", "conveyor"],
    skus: ["COKE-500ML-PET", "SPRITE-500ML-PET", "FANTA-500ML-PET"],
  },
  can: {
    label: "Cans",
    designedSpeed: 6000,
    volumeL: 0.33,
    machines: ["filler", "packer", "conveyor"],
    skus: ["COKE-330ML-CAN", "SPRITE-330ML-CAN", "FANTA-330ML-CAN"],
  },
  petLarge: {
    label: "PET Bottles 1.5L",
    designedSpeed: 3500,
    volumeL: 1.5,
    machines: ["blower", "filler", "capper", "labeler", "packer", "conveyor"],
    skus: ["COKE-1.5L-PET", "SPRITE-1.5L-PET", "FANTA-1.5L-PET"],
  },
};

/**
 * Factory profiles (percentages). Cairo is the best performer, Giza the weakest,
 * so the "all factories" dashboard comparison looks meaningful.
 */
const FACTORY_SEED_DATA = [
  {
    code: "CAI-01",
    name: "Cairo Plant",
    location: "Cairo, Egypt",
    profile: {
      availability: 92,
      performance: 90,
      quality: 98.5,
      breakdownBias: 0.8,
      energyPerLiter: 0.085,
      waterPerLiter: 1.7,
      mtbfFactor: 1.15,
    },
    lines: [
      { type: "glass" },
      { type: "pet" },
      { type: "can" },
      { type: "petLarge" },
    ],
  },
  {
    code: "ALX-01",
    name: "Alexandria Plant",
    location: "Alexandria, Egypt",
    profile: {
      availability: 89,
      performance: 87,
      quality: 98,
      breakdownBias: 1.0,
      energyPerLiter: 0.095,
      waterPerLiter: 1.85,
      mtbfFactor: 1.0,
    },
    lines: [
      { type: "glass" },
      { type: "pet" },
      { type: "can" },
      { type: "petLarge" },
    ],
  },
  {
    code: "MAN-01",
    name: "Mansoura Plant",
    location: "Mansoura, Dakahlia, Egypt",
    profile: {
      availability: 86,
      performance: 85,
      quality: 97.5,
      breakdownBias: 1.1,
      energyPerLiter: 0.105,
      waterPerLiter: 2.0,
      mtbfFactor: 0.9,
    },
    lines: [{ type: "pet" }, { type: "can" }, { type: "petLarge" }],
  },
  {
    code: "GIZ-01",
    name: "Giza Plant",
    location: "Giza, Egypt",
    profile: {
      availability: 80,
      performance: 82,
      quality: 96,
      breakdownBias: 1.4,
      energyPerLiter: 0.12,
      waterPerLiter: 2.3,
      mtbfFactor: 0.75,
    },
    // Last line is stopped, so the dashboard can show a "down" line.
    lines: [
      { type: "glass" },
      { type: "pet" },
      { type: "can", status: "stopped" },
    ],
  },
];

/** Relative weight of each loss category (minutes lost per hour). */
const LOSS_WEIGHTS = {
  breakdown: 0.3,
  minorStops: 0.27,
  changeover: 0.18,
  idle: 0.15,
  cleansing: 0.1,
};

/** How each loss category shows up in the status timeline. */
const LOSS_STATUS = {
  breakdown: {
    status: "faulty",
    reasons: [
      "Filler valve failure",
      "Conveyor motor overload",
      "Capper torque fault",
      "Labeler sensor fault",
      "Packer jam",
    ],
  },
  minorStops: {
    status: "stopped",
    reasons: [
      "Bottle jam on conveyor",
      "Cap feeder blockage",
      "Label misfeed",
      "Sensor reset",
    ],
  },
  changeover: {
    status: "stopped",
    reasons: ["Product changeover (SKU switch)", "Format change"],
  },
  idle: {
    status: "idle",
    reasons: [
      "Waiting for raw material",
      "Waiting for operator",
      "Upstream starved",
    ],
  },
  cleansing: {
    status: "maintenance",
    reasons: ["Scheduled CIP cleaning", "Sanitation cycle"],
  },
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const rnd = (min, max) => faker.number.float({ min, max });
const round = (n, d = 2) => Number(n.toFixed(d));
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const log = (msg) => console.log(`[seed] ${msg}`);

/** All time anchors derived from "now" (local server time). */
function makeTimeContext(now = new Date()) {
  const currentHourStart = new Date(now);
  currentHourStart.setMinutes(0, 0, 0);

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const rangeStart = new Date(startOfToday);
  rangeStart.setDate(rangeStart.getDate() - HISTORY_DAYS);

  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  return {
    now,
    currentHourStart,
    planAnchor: new Date(currentHourStart.getTime() - 5 * HOUR_MS), // start of the in-progress plan block
    startOfToday,
    startOfYesterday,
    rangeStart,
    hoursElapsedToday: (now - startOfToday) / HOUR_MS,
  };
}

/**
 * SKU produced on a line during plan block k (k = 0 is the in-progress block).
 * Planning and ProductionMetrics both use this, so they always agree.
 */
function skuForBlock(meta, k) {
  const n = meta.type.skus.length;
  return meta.type.skus[(((meta.skuOffset + k) % n) + n) % n];
}
const blockIndexOf = (hourStart, ctx) =>
  Math.floor(
    (hourStart.getTime() - ctx.planAnchor.getTime()) /
      (PLAN_BLOCK_HOURS * HOUR_MS),
  );

function makeLineEntry(doc, definition, factoryDefinition, index) {
  const type = LINE_TYPES[definition.type];
  faker.seed(SEED + 2000 + index);

  return {
    doc,
    meta: {
      index,
      typeKey: definition.type,
      type,
      profile: factoryDefinition.profile,
      factoryId: doc.factoryId,
      factoryCode: factoryDefinition.code,
      offset: rnd(-2, 2),
      skuOffset: faker.number.int({ min: 0, max: type.skus.length - 1 }),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Factories, Lines, Machines                                          */
/* ------------------------------------------------------------------ */

/** Builds factories, lines and machines in memory (ids pre-generated). */
function buildPlant(ctx) {
  const factories = [];
  const lineEntries = []; // { doc, meta } – meta is seed-only info, not saved
  const machines = [];
  let lineIndex = 0;

  for (const fd of FACTORY_SEED_DATA) {
    const factoryId = new mongoose.Types.ObjectId();
    let capacity = 0;

    fd.lines.forEach((ld, i) => {
      const type = LINE_TYPES[ld.type];
      lineIndex += 1;
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        factoryId,
        name: `Line ${i + 1} - ${type.label}`,
        lineCode: `L${i + 1}`,
        status: ld.status || "active",
        designedSpeed: type.designedSpeed,
      };
      capacity += type.designedSpeed;

      const entry = makeLineEntry(doc, ld, fd, lineIndex);
      lineEntries.push(entry);
      machines.push(...buildMachines(entry, ctx));
    });

    factories.push({
      _id: factoryId,
      name: fd.name,
      code: fd.code,
      location: fd.location,
      totalCapacity: capacity, // bottles/hour = sum of the lines' designedSpeed
      status: "active",
    });
  }

  return { factories, lineEntries, machines };
}

function buildEntriesFromExisting(factories, lines) {
  const factoryByCode = new Map(
    factories.map((factory) => [factory.code, factory]),
  );
  const expectedCodes = new Set(FACTORY_SEED_DATA.map(({ code }) => code));
  const factoryCodes = factories.map(({ code }) => code);

  if (
    factories.length !== FACTORY_SEED_DATA.length ||
    factoryCodes.some((code) => !expectedCodes.has(code)) ||
    new Set(factoryCodes).size !== factoryCodes.length
  ) {
    throw new Error(
      "Database factories do not match seed definitions; run npm run seed.",
    );
  }

  const lineEntries = [];
  let index = 0;

  for (const factoryDefinition of FACTORY_SEED_DATA) {
    const factory = factoryByCode.get(factoryDefinition.code);
    if (!factory) {
      throw new Error(
        `Seed factory ${factoryDefinition.code} is missing; run npm run seed.`,
      );
    }

    const factoryLines = lines.filter(
      (line) => String(line.factoryId) === String(factory._id),
    );
    if (factoryLines.length !== factoryDefinition.lines.length) {
      throw new Error(
        `Lines for ${factoryDefinition.code} do not match seed definitions; run npm run seed.`,
      );
    }

    for (
      let lineIndex = 0;
      lineIndex < factoryDefinition.lines.length;
      lineIndex += 1
    ) {
      const definition = factoryDefinition.lines[lineIndex];
      const lineCode = `L${lineIndex + 1}`;
      const doc = factoryLines.find((line) => line.lineCode === lineCode);
      if (!doc) {
        throw new Error(
          `Line ${factoryDefinition.code}/${lineCode} is missing; run npm run seed.`,
        );
      }

      index += 1;
      lineEntries.push(
        makeLineEntry(doc, definition, factoryDefinition, index),
      );
    }
  }

  if (lineEntries.length !== lines.length) {
    throw new Error(
      "Database contains lines outside seed definitions; run npm run seed.",
    );
  }

  return lineEntries;
}

function buildMachines({ doc: line, meta }, ctx) {
  faker.seed(SEED + 1000 + meta.index);
  const isDown = line.status !== "active";

  return meta.type.machines.map((type) => ({
    lineId: line._id,
    name: `${meta.factoryCode}-${line.lineCode} ${capitalize(type)}`,
    type,
    status: !isDown ? "running" : type === "filler" ? "faulty" : "idle",
    mtbf: round(rnd(60, 160) * meta.profile.mtbfFactor, 1), // hours
    uptime: round(
      Math.max(ctx.hoursElapsedToday, 1) *
        (meta.profile.availability / 100) *
        rnd(0.9, 1.0) *
        (isDown ? 0.5 : 1),
      1,
    ), // hours
  }));
}

/* ------------------------------------------------------------------ */
/* Users                                                               */
/* ------------------------------------------------------------------ */

function buildUsers(factories) {
  const byCode = Object.fromEntries(factories.map((f) => [f.code, f._id]));
  faker.seed(SEED);

  const defs = [
    { email: "admin@cocacola.com", role: "admin", factory: null },
    { email: "manager@cocacola.com", role: "plant_manager", factory: "CAI-01" }, // Cairo manager
    {
      email: "alex.manager@cocacola.com",
      role: "plant_manager",
      factory: "ALX-01",
    },
    {
      email: "mansoura.manager@cocacola.com",
      role: "plant_manager",
      factory: "MAN-01",
    },
    {
      email: "giza.manager@cocacola.com",
      role: "plant_manager",
      factory: "GIZ-01",
    },
    {
      email: "supervisor@cocacola.com",
      role: "line_supervisor",
      factory: "CAI-01",
    },
    {
      email: "maintenance@cocacola.com",
      role: "maintenance_engineer",
      factory: "CAI-01",
    },
  ];

  return defs.map((d) => ({
    name: faker.person.fullName(),
    email: d.email,
    password: DEFAULT_PASSWORD, // plain text on purpose: the model hashes it on save
    role: d.role,
    assignedFactory: d.factory ? byCode[d.factory] : null,
  }));
}

/* ------------------------------------------------------------------ */
/* ProductionMetrics (one record per line per hour)                    */
/* ------------------------------------------------------------------ */

/** Splits the lost minutes of an hour over the 5 loss categories. */
function generateLossTree(lossMinutes, profile, isIncident, forcedCategory) {
  const empty = {
    breakdown: 0,
    minorStops: 0,
  };
  if (lossMinutes <= 0) return empty;
  if (forcedCategory) return { ...empty, [forcedCategory]: lossMinutes };

  const weights = {};
  for (const [cat, w] of Object.entries(LOSS_WEIGHTS)) {
    let weight = w * rnd(0.6, 1.4);
    if (cat === "breakdown")
      weight *= profile.breakdownBias * (isIncident ? 4 : 1);
    weights[cat] = weight;
  }
  const total = sum(Object.values(weights));
  const result = {};
  for (const cat of Object.keys(weights))
    result[cat] = (weights[cat] / total) * lossMinutes;
  return result;
}

/**
 * Builds the embedded status timeline for one hour: running chunks interleaved
 * with the loss events, covering [hourStart, hourStart + spanMs] with no gaps.
 */
function generateTimeline(
  hourStart,
  spanMs,
  lossTree,
  isOngoing,
  forcedReason,
) {
  const spanMin = spanMs / 60000;

  const segments = [];
  for (const [cat, mins] of Object.entries(lossTree)) {
    if (mins < 0.05) continue;
    const pieces = cat === "minorStops" && mins > 1.5 ? 2 : 1;
    for (let i = 0; i < pieces; i += 1)
      segments.push({ cat, minutes: mins / pieces });
  }
  const ordered = faker.helpers.shuffle([...segments]);
  const runMin = Math.max(0, spanMin - sum(segments.map((s) => s.minutes)));

  const weights = Array.from({ length: ordered.length + 1 }, () => rnd(0.2, 1));
  const weightSum = sum(weights);
  const chunks = [];
  ordered.forEach((seg, i) => {
    chunks.push({
      status: "running",
      reason: "",
      ms: (runMin * 60000 * weights[i]) / weightSum,
    });
    const info = LOSS_STATUS[seg.cat];
    chunks.push({
      status: info.status,
      reason: forcedReason || faker.helpers.arrayElement(info.reasons),
      ms: seg.minutes * 60000,
    });
  });
  chunks.push({
    status: "running",
    reason: "",
    ms: (runMin * 60000 * weights[ordered.length]) / weightSum,
  });

  // Drop sub-second chunks, make sure something is left.
  let kept = chunks.filter((c) => c.ms >= 1000);
  if (kept.length === 0) kept = [{ status: "running", reason: "", ms: spanMs }];

  const events = [];
  let cursor = hourStart.getTime();
  kept.forEach((c, i) => {
    const isLast = i === kept.length - 1;
    const end = isLast
      ? hourStart.getTime() + spanMs
      : cursor + Math.round(c.ms);
    events.push({
      status: c.status,
      startedAt: new Date(cursor),
      endedAt: isLast && isOngoing ? null : new Date(end),
      reason: c.reason,
    });
    cursor = end;
  });
  return events;
}

/** Builds one hourly ProductionMetrics document for one line. */
function generateMetricsRecord(entry, hourStart, ctx) {
  const { doc: line, meta } = entry;
  const { profile, type } = meta;

  const spanMs = Math.min(HOUR_MS, ctx.now - hourStart);
  if (spanMs <= 0) return null;
  const spanMin = spanMs / 60000;
  const spanHours = spanMs / HOUR_MS;
  const isOngoing = spanMs < HOUR_MS;

  // Same line + same hour => same numbers on every run.
  faker.seed(
    SEED + meta.index * 10_000_000 + Math.floor(hourStart.getTime() / HOUR_MS),
  );

  const isDown =
    line.status !== "active" &&
    ctx.currentHourStart - hourStart < DOWN_HOURS * HOUR_MS;
  const hourOfDay = hourStart.getHours();

  // --- OEE components (percent) ---
  let availability = 0;
  let performance = 0;
  let quality = 0;
  let isIncident = false;
  if (!isDown) {
    const night = hourOfDay < 6 ? -4 : 0;
    availability = profile.availability + meta.offset + night + rnd(-7, 7);
    performance = profile.performance + meta.offset + rnd(-6, 6);
    quality = profile.quality + rnd(-1.5, 1.5);
    if (rnd(0, 1) < 0.06) {
      availability = rnd(40, 65); // a bad hour (major breakdown)
      isIncident = true;
    }
    availability = clamp(availability, 0, 99);
    performance = clamp(performance, 0, 100);
    quality = clamp(quality, 0, 99.9);
  }
  const overall =
    (availability / 100) * (performance / 100) * (quality / 100) * 100; // OEE = A x P x Q

  // --- Loss tree (minutes) ---
  const lossMinutes = (1 - availability / 100) * spanMin;
  const forcedCategory = isDown
    ? line.status === "maintenance"
      ? "cleansing"
      : "breakdown"
    : null;
  const lossRaw = generateLossTree(
    lossMinutes,
    profile,
    isIncident,
    forcedCategory,
  );
  const forcedReason = isDown
    ? line.status === "maintenance"
      ? "Planned preventive maintenance"
      : "Line stopped - filler fault under investigation"
    : null;
  const statusTimeline = generateTimeline(
    hourStart,
    spanMs,
    lossRaw,
    isOngoing,
    forcedReason,
  );

  const lossTree = {};
  for (const [k, v] of Object.entries(lossRaw)) lossTree[k] = round(v, 2);
  // OEE waterfall: availability losses (5 categories above) -> speed loss -> quality loss
  const runMinutes = (availability / 100) * spanMin;
  lossTree.speedLoss = round(runMinutes * (1 - performance / 100), 2);
  lossTree.qualityLoss = round(
    runMinutes * (performance / 100) * (1 - quality / 100),
    2,
  );

  // --- Production ---
  const bottles = Math.round(
    line.designedSpeed * (availability / 100) * (performance / 100) * spanHours,
  );
  const packs = Math.floor(bottles / BOTTLES_PER_PACK);
  const pallets = Math.floor(packs / PACKS_PER_PALLET);
  const actualSpeed = Math.round(line.designedSpeed * (performance / 100)); // speed while running

  // --- Cycle time (seconds per bottle) ---
  let cycleTime = { avg: 0, min: 0, max: 0 };
  if (actualSpeed > 0) {
    const avg = 3600 / actualSpeed;
    cycleTime = {
      avg: round(avg, 3),
      min: round(avg * rnd(0.5, 0.85), 3),
      max: round(avg * rnd(1.3, 2.2), 3),
    };
  }

  // --- Usage KPIs (worse availability => slightly higher usage) ---
  let usageKpi = {
    energyPerLiter: 0,
    energyPerBottle: 0,
    waterPerLiter: 0,
    waterPerBottle: 0,
  };
  if (!isDown) {
    const penalty = 1 + (1 - availability / 100) * 0.5;
    const energyPerLiter = profile.energyPerLiter * penalty * rnd(0.95, 1.05);
    const waterPerLiter = profile.waterPerLiter * penalty * rnd(0.95, 1.05);
    usageKpi = {
      energyPerLiter: round(energyPerLiter, 4), // kWh / L
      energyPerBottle: round(energyPerLiter * type.volumeL, 4), // kWh / bottle
      waterPerLiter: round(waterPerLiter, 3), // L / L
      waterPerBottle: round(waterPerLiter * type.volumeL, 3), // L / bottle
    };
  }

  // --- Power (kWh used this hour, power factor) ---
  const liters = bottles * type.volumeL;
  const power = {
    kWh: round(liters * usageKpi.energyPerLiter, 1),
    powerFactor: isDown ? 0 : round(rnd(0.85, 0.99), 3),
  };

  // --- MTBF (hours): dips in bad hours, higher in better factories ---
  const mtbf = isDown
    ? 0
    : round(profile.mtbfFactor * (availability / 100) * rnd(70, 150), 1);

  return {
    lineId: line._id,
    factoryId: meta.factoryId,
    timestamp: hourStart,
    sku: skuForBlock(meta, blockIndexOf(hourStart, ctx)),
    productionVolume: { bottles, packs, pallets },
    speed: { actual: actualSpeed, target: line.designedSpeed },
    cycleTime,
    oee: {
      overall: round(overall, 2),
      availability: round(availability, 2),
      performance: round(performance, 2),
      quality: round(quality, 2),
    },
    lossTree,
    usageKpi,
    power,
    uptimeMinutes: round(runMinutes, 2), // minutes the line was ON (OFF = elapsed minutes - this)
    mtbf,
    statusTimeline,
  };
}

/** One record per hour, from (today - 7 days) 00:00 up to the current hour. */
function buildMetrics(lineEntries, ctx) {
  const docs = [];
  for (const entry of lineEntries) {
    for (
      let t = ctx.rangeStart.getTime();
      t <= ctx.currentHourStart.getTime();
      t += HOUR_MS
    ) {
      const rec = generateMetricsRecord(entry, new Date(t), ctx);
      if (rec) docs.push(rec);
    }
  }
  return docs;
}

/* ------------------------------------------------------------------ */
/* Planning                                                            */
/* ------------------------------------------------------------------ */

/** Time blocks (hours relative to the current hour) for each line. */
const PLAN_BLOCKS = [
  { k: -2, from: -29, to: -17, status: "completed" },
  { k: -1, from: -17, to: -5, status: "completed" },
  { k: 0, from: -5, to: 7, status: "in_progress" },
  { k: 1, from: 7, to: 19, status: "planned" },
  { k: 2, from: 19, to: 31, status: "planned" },
];

function buildPlanning(lineEntries, ctx) {
  const docs = [];
  const at = (h) => new Date(ctx.currentHourStart.getTime() + h * HOUR_MS);

  for (const { doc: line, meta } of lineEntries) {
    faker.seed(SEED + 3000 + meta.index);
    const blocks = [...PLAN_BLOCKS];
    if (meta.index % 5 === 0)
      blocks.push({ k: 3, from: 31, to: 43, status: "cancelled" });

    blocks.forEach((b) => {
      const hours = b.to - b.from;
      const targetQuantity = Math.max(
        1000,
        Math.round((hours * line.designedSpeed * 0.7) / 1000) * 1000,
      );
      let producedQuantity = 0;
      if (b.status === "completed")
        producedQuantity = Math.round(targetQuantity * rnd(0.95, 1.0));
      if (b.status === "in_progress")
        producedQuantity = Math.round(
          targetQuantity * (-b.from / hours) * rnd(0.9, 1.0),
        );

      docs.push({
        lineId: line._id,
        productSKU: skuForBlock(meta, b.k),
        targetQuantity,
        producedQuantity,
        startTime: at(b.from),
        endTime: at(b.to),
        status: b.status,
      });
    });
  }
  return docs;
}

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

function buildReports(factories, lineEntries, users, ctx) {
  const adminId = users.find((u) => u.role === "admin")._id;
  const docs = [];
  const dateTag = (d) => d.toISOString().slice(0, 10);

  for (const f of factories) {
    const manager = users.find(
      (u) =>
        u.role === "plant_manager" &&
        String(u.assignedFactory) === String(f._id),
    );
    const generatedBy = manager ? manager._id : adminId;
    const firstLine = lineEntries.find(
      (e) => String(e.doc.factoryId) === String(f._id),
    ).doc;
    const weekStart = new Date(ctx.startOfToday);
    weekStart.setDate(weekStart.getDate() - 7);
    const slug = f.code.toLowerCase();

    docs.push(
      {
        title: `${f.name} - Daily Summary (${dateTag(ctx.startOfYesterday)})`,
        type: "daily_summary",
        factoryId: f._id,
        lineId: null,
        generatedBy,
        fileUrl: `/reports/${slug}-daily-summary-${dateTag(ctx.startOfYesterday)}.pdf`,
        period: { start: ctx.startOfYesterday, end: ctx.startOfToday },
      },
      {
        title: `${f.name} - Weekly OEE Analysis`,
        type: "oee_analysis",
        factoryId: f._id,
        lineId: null,
        generatedBy,
        fileUrl: `/reports/${slug}-oee-weekly-${dateTag(ctx.startOfToday)}.pdf`,
        period: { start: weekStart, end: ctx.startOfToday },
      },
      {
        title: `${f.name} - ${firstLine.name} Downtime Report`,
        type: "downtime_report",
        factoryId: f._id,
        lineId: firstLine._id,
        generatedBy,
        fileUrl: `/reports/${slug}-${firstLine.lineCode.toLowerCase()}-downtime-${dateTag(ctx.startOfYesterday)}.pdf`,
        period: { start: ctx.startOfYesterday, end: ctx.startOfToday },
      },
      {
        title: `${f.name} - Weekly Sustainability Report`,
        type: "sustainability",
        factoryId: f._id,
        lineId: null,
        generatedBy,
        fileUrl: `/reports/${slug}-sustainability-${dateTag(ctx.startOfToday)}.pdf`,
        period: { start: weekStart, end: ctx.startOfToday },
      },
    );
  }
  return docs;
}

/* ------------------------------------------------------------------ */
/* DB helpers + main                                                   */
/* ------------------------------------------------------------------ */

async function insertInBatches(Model, docs, label) {
  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    await Model.insertMany(docs.slice(i, i + BATCH_SIZE));
  }
  log(`${label}: inserted ${docs.length}`);
}

async function clearCollections() {
  const models = [
    Report,
    Planning,
    ProductionMetrics,
    Machine,
    Line,
    User,
    Factory,
  ];
  for (const Model of models) await Model.deleteMany({});
  log("Old data cleared");
}

async function seed() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) throw new Error("Missing MONGODB_URI (or MONGO_URI) in .env");
  if (
    process.env.NODE_ENV === "production" &&
    !process.argv.includes("--force")
  ) {
    throw new Error(
      "Refusing to wipe data while NODE_ENV=production. Re-run with --force if you are sure.",
    );
  }

  try {
    configureDnsServers();
    await mongoose.connect(uri);
    log(
      `Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`,
    );

    await clearCollections();

    const ctx = makeTimeContext(new Date());
    const { factories, lineEntries, machines } = buildPlant(ctx);
    const lines = lineEntries.map((e) => e.doc);

    // 1) Factories -> Lines -> Machines
    await insertInBatches(Factory, factories, "Factories");
    await insertInBatches(Line, lines, "Lines");
    await insertInBatches(Machine, machines, "Machines");

    // 2) Users: create() (not insertMany) so the model's pre-save hook hashes passwords
    const users = await User.create(buildUsers(factories));
    log(`Users: inserted ${users.length}`);

    // 3) Metrics, Planning, Reports
    await insertInBatches(
      ProductionMetrics,
      buildMetrics(lineEntries, ctx),
      "ProductionMetrics",
    );
    await insertInBatches(
      Planning,
      buildPlanning(lineEntries, ctx),
      "Planning",
    );
    await insertInBatches(
      Report,
      buildReports(factories, lineEntries, users, ctx),
      "Reports",
    );

    // Summary
    const counts = {};
    for (const [name, Model] of Object.entries({
      User,
      Factory,
      Line,
      Machine,
      ProductionMetrics,
      Planning,
      Report,
    })) {
      counts[name] = await Model.countDocuments();
    }
    console.log("\n===== Seed summary =====");
    console.table(counts);
    console.log(
      `Login with admin@cocacola.com or manager@cocacola.com  |  password: ${DEFAULT_PASSWORD}\n`,
    );
  } catch (err) {
    console.error("[seed] FAILED:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

// Exported for testing; runs only when called directly (npm run seed).
module.exports = {
  makeTimeContext,
  buildPlant,
  buildEntriesFromExisting,
  buildUsers,
  buildMetrics,
  buildPlanning,
  buildReports,
};

if (require.main === module) seed();
