import mongoose from "mongoose";
export declare const Notification: mongoose.Model<{
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
} & mongoose.DefaultTimestampProps, {}, {}, {
    id: string;
}, mongoose.Document<unknown, {}, {
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, {
    timestamps: true;
}> & Omit<{
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, {
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
} & mongoose.DefaultTimestampProps, {
    id: string;
}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & Omit<{
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, unknown, {
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>, {
    read: boolean;
    userId: mongoose.Types.ObjectId;
    title: string;
    body: string;
    kind: string;
    createdAt: NativeDate;
    updatedAt: NativeDate;
} & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>;
//# sourceMappingURL=Notification.d.ts.map