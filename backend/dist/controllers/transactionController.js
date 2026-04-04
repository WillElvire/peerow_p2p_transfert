"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTransaction = createTransaction;
exports.listTransactions = listTransactions;
const transactionService = __importStar(require("../services/transactionService"));
const httpError_1 = require("../lib/httpError");
async function createTransaction(req, res) {
    try {
        const data = await transactionService.createTransfer(req.userId, req.body);
        res.status(201).json(data);
    }
    catch (err) {
        (0, httpError_1.handleControllerError)(res, err);
    }
}
async function listTransactions(req, res) {
    try {
        const data = await transactionService.listTransactionsForUser(req.userId, {
            page: typeof req.query.page === "string" ? req.query.page : undefined,
            limit: typeof req.query.limit === "string" ? req.query.limit : undefined,
            status: typeof req.query.status === "string" ? req.query.status : undefined,
        });
        res.json(data);
    }
    catch (err) {
        (0, httpError_1.handleControllerError)(res, err);
    }
}
//# sourceMappingURL=transactionController.js.map