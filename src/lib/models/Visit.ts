import { model, models, Schema } from "mongoose";

export interface VisitTimelineEvent {
  id: string;
  type: string;
  value?: string;
  at: Date;
}

export interface VisitData {
  sessionId: string;
  code: string | null;
  firstSeen: Date;
  lastSeen: Date;
  activeSeconds: number;
  maxScroll: number;
  sections: string[];
  projectsOpened: string[];
  clicks: string[];
  country: string | null;
  city: string | null;
  device: string;
  os: string;
  browser: string;
  referrer: string | null;
  ipHash: string | null;
  hasHeartbeat: boolean;
  real: boolean;
  timeline: VisitTimelineEvent[];
}

const VisitTimelineEventSchema = new Schema<VisitTimelineEvent>(
  {
    id: { type: String, required: true },
    type: { type: String, required: true },
    value: { type: String },
    at: { type: Date, required: true },
  },
  { _id: false }
);

const VisitSchema = new Schema<VisitData>(
  {
    sessionId: { type: String, required: true, unique: true },
    code: { type: String, default: null },
    firstSeen: { type: Date, required: true },
    lastSeen: { type: Date, required: true },
    activeSeconds: { type: Number, required: true, default: 0 },
    maxScroll: { type: Number, required: true, default: 0 },
    sections: { type: [String], default: [] },
    projectsOpened: { type: [String], default: [] },
    clicks: { type: [String], default: [] },
    country: { type: String, default: null },
    city: { type: String, default: null },
    device: { type: String, required: true, default: "Unknown" },
    os: { type: String, required: true, default: "Unknown" },
    browser: { type: String, required: true, default: "Unknown" },
    referrer: { type: String, default: null },
    ipHash: { type: String, default: null },
    hasHeartbeat: { type: Boolean, required: true, default: false },
    real: { type: Boolean, required: true, default: false },
    timeline: { type: [VisitTimelineEventSchema], default: [] },
  },
  { collection: "visits", versionKey: false }
);

VisitSchema.index({ code: 1 });
VisitSchema.index({ firstSeen: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export const VisitModel = models.Visit || model<VisitData>("Visit", VisitSchema);
