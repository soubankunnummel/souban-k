import { model, models, Schema } from "mongoose";

export interface TrackedLinkData {
  code: string;
  label: string;
  company: string;
  role: string;
  createdAt: Date;
  active: boolean;
}

const TrackedLinkSchema = new Schema<TrackedLinkData>(
  {
    code: { type: String, required: true, unique: true },
    label: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    createdAt: { type: Date, required: true, default: Date.now },
    active: { type: Boolean, required: true, default: true },
  },
  { collection: "links", versionKey: false }
);

export const TrackedLinkModel =
  models.TrackedLink || model<TrackedLinkData>("TrackedLink", TrackedLinkSchema);
