import mongoose, { Document, Schema } from "mongoose";

export interface IToken extends Document {
  userId: mongoose.Types.ObjectId;
  token: string;
  type: "refresh" | "reset";
  expires: Date;
  blacklisted: boolean;
  userAgent?: string;
  ipAddress?: string;
  lastActivity: Date;
  deviceInfo?: {
    browser?: string;
    os?: string;
    device?: string;
    platform?: string;
  };
  location?: {
    country?: string;
    city?: string;
    region?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const tokenSchema = new Schema<IToken>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    token: { type: String, required: true },
    type: { type: String, enum: ["refresh", "reset"], required: true },
    expires: { type: Date, required: true },
    blacklisted: { type: Boolean, default: false },
    userAgent: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    lastActivity: {
      type: Date,
      default: Date.now,
    },
    deviceInfo: {
      deviceType: {
        type: String,
        enum: ["Desktop", "Mobile", "Tablet", "Unknown"],
        default: "Unknown",
      },
      browser: {
        type: String,
        default: "Unknown",
      },
      os: {
        type: String,
        default: "Unknown",
      },
      platform: {
        type: String,
        default: "Unknown",
      },
    },
    location: {
      country: String,
      city: String,
      region: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour expiration automatique
tokenSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });
tokenSchema.index({ userId: 1, type: 1 });
tokenSchema.index({ token: 1 });
tokenSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });
tokenSchema.index({ userId: 1, blacklisted: 1 });

const TokenModel = mongoose.model<IToken>("Token", tokenSchema);

export default TokenModel;
