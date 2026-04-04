import mongoose from "mongoose";

const txStatuses = ["pending", "processing", "completed", "failed"] as const;

const beneficiaryBankSchema = new mongoose.Schema(
  {
    bankName: { type: String, trim: true },
    iban: { type: String, trim: true },
    bic: { type: String, trim: true },
    accountNumber: { type: String, trim: true },
  },
  { _id: false },
);

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: { type: Number, required: true },
    currencyFrom: { type: String, required: true },
    currencyTo: { type: String, required: true },
    amountTo: { type: Number, default: null },
    beneficiary: { type: String, required: true, trim: true },
    beneficiaryBank: { type: beneficiaryBankSchema, default: undefined },
    corridor: { type: String, required: true },
    reference: { type: String },
    status: {
      type: String,
      enum: txStatuses,
      default: "processing",
    },
  },
  { timestamps: true },
);

export type TxStatus = (typeof txStatuses)[number];

export const Transaction = mongoose.model("Transaction", transactionSchema);
