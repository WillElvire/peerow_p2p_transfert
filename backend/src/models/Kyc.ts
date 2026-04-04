import mongoose from "mongoose";

const kycStatuses = ["none", "pending", "approved", "rejected"] as const;
const docTypes = ["id", "passport"] as const;

const kycSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: kycStatuses,
      default: "none",
    },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    birthDate: { type: String, default: "" },
    country: { type: String, default: "" },
    documentType: { type: String, enum: docTypes, default: "id" },
    documentFileName: { type: String, default: null },
    submittedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: null },
  },
  { timestamps: true },
);

export type KycStatus = (typeof kycStatuses)[number];
export type KycDocumentType = (typeof docTypes)[number];

export const Kyc = mongoose.model("Kyc", kycSchema);
