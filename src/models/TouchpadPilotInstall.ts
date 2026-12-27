import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITouchpadPilotInstall extends Document {
  install_id: string;
  app_version: string;
  os: string;
  input_mode: string;
  license_state: string;
  first_seen_at: Date;
  last_seen_at: Date;
}

const TouchpadPilotInstallSchema = new Schema<ITouchpadPilotInstall>(
  {
    install_id: { type: String, required: true, unique: true, maxlength: 64 },
    app_version: { type: String, required: true, maxlength: 32 },
    os: { type: String, required: true, maxlength: 64 },
    input_mode: { type: String, required: true, maxlength: 32 },
    license_state: { type: String, required: true, maxlength: 32 },
    first_seen_at: { type: Date, required: true, default: Date.now },
    last_seen_at: { type: Date, required: true, default: Date.now },
  },
  {
    collection: "touchpadpilot_installs",
    timestamps: false,
  }
);

TouchpadPilotInstallSchema.index({ last_seen_at: -1 });
TouchpadPilotInstallSchema.index({ license_state: 1, input_mode: 1 });

export const TouchpadPilotInstall: Model<ITouchpadPilotInstall> =
  mongoose.models.TouchpadPilotInstall ||
  mongoose.model<ITouchpadPilotInstall>(
    "TouchpadPilotInstall",
    TouchpadPilotInstallSchema
  );
