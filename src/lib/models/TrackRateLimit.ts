import { model, models, Schema } from "mongoose";

interface TrackRateLimitData {
  key: string;
  count: number;
  expiresAt: Date;
}

const TrackRateLimitSchema = new Schema<TrackRateLimitData>(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, required: true, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { collection: "trackRateLimits", versionKey: false }
);

TrackRateLimitSchema.index({ key: 1 }, { unique: true });
TrackRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const TrackRateLimitModel =
  models.TrackRateLimit || model<TrackRateLimitData>("TrackRateLimit", TrackRateLimitSchema);
