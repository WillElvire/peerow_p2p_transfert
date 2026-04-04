"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Kyc = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const kycStatuses = ["none", "pending", "approved", "rejected"];
const docTypes = ["id", "passport"];
const kycSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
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
}, { timestamps: true });
exports.Kyc = mongoose_1.default.model("Kyc", kycSchema);
//# sourceMappingURL=Kyc.js.map