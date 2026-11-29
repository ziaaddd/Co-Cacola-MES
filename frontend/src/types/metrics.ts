// Production volume returned by factory and line metric endpoints.
export interface ProductionVolume {
  bottles: number;
  packs: number;
  pallets: number;
}

// OEE values returned by factory and line metric endpoints.
export interface OeeMetrics {
  overall: number;
  availability: number;
  performance: number;
  quality: number;
}

// Speed values returned by factory and line metric endpoints.
export interface SpeedMetrics {
  actual: number;
  target: number;
  min: number;
  max: number;
}

// Cycle time values returned by factory and line metric endpoints.
export interface CycleTimeMetrics {
  avg: number;
  min: number;
  max: number;
}

// Loss categories returned by factory and line metric endpoints.
export interface LossTreeMetrics {
  breakdown: number;
  cleansing: number;
  changeover: number;
  idle: number;
  minorStops: number;
  speedLoss: number;
  qualityLoss: number;
}

// Usage KPIs returned by factory and line metric endpoints.
export interface UsageKpi {
  energyPerLiter: number;
  energyPerBottle: number;
  waterPerLiter: number;
  waterPerBottle: number;
}

// Power values returned by factory and line metric endpoints.
export interface PowerMetrics {
  kWh: number;
  powerFactor: number;
}

// Uptime aggregation returned by factory and line metric endpoints.
export interface UptimeMinutes {
  total: number;
  avg: number;
  min: number;
  max: number;
}

// Uptime split returned by factory and line metric endpoints.
export interface UptimeSplit {
  on: number;
  off: number;
}

// Aggregate metrics returned by GET /factories, GET /factories/:id, and GET /lines/:id.
export interface MetricsSummary {
  recordCount: number;
  lineCount: number;
  productionVolume: ProductionVolume;
  oee: OeeMetrics;
  speed: SpeedMetrics;
  cycleTime: CycleTimeMetrics;
  lossTree: LossTreeMetrics;
  usageKpi: UsageKpi;
  power: PowerMetrics;
  uptimeMinutes: UptimeMinutes;
  uptimeSplit: UptimeSplit;
  mtbf: number;
}

// Series point returned by GET /lines/:id/metrics.
export interface MetricsSeriesPoint {
  timestamp: string;
  recordCount: number;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  mtbf: number;
  speed: { avg: number; min: number; max: number };
  cycleTime: { avg: number; min: number; max: number };
  uptimeMinutes: number;
  onPercent: number;
  value: number;
}

// Result metadata returned by GET /lines/:id/metrics.
export interface MetricsSeriesMeta {
  period: "today" | "yesterday" | "last_week";
  metric: "oee" | "mtbf" | "uptime" | "speed" | "cycleTime";
  interval: "hour" | "day";
  start: string;
  end: string;
}
