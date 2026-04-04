"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Transaction = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const txStatuses = ["pending", "processing", "completed", "failed"];
const beneficiaryBankSchema = new mongoose_1.default.Schema({
    bankName: { type: String, trim: true },
    iban: { type: String, trim: true },
    bic: { type: String, trim: true },
    accountNumber: { type: String, trim: true },
}, { _id: false });
const transactionSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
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
}, { timestamps: true });
exports.Transaction = mongoose_1.default.model("Transaction", transactionSchema);
//# sourceMappingURL=Transaction.js.map