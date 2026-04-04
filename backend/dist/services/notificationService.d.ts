export declare function listForUser(userId: string | undefined, limitParam?: string): Promise<{
    items: {
        id: string;
        title: string;
        body: string;
        read: boolean;
        kind: string;
        createdAt: string;
    }[];
}>;
export declare function markAllReadForUser(userId: string | undefined): Promise<{
    ok: true;
}>;
export declare function markOneReadForUser(userId: string | undefined, id: string | undefined): Promise<{
    item: {
        id: string;
        title: string;
        body: string;
        read: boolean;
        kind: string;
        createdAt: string;
    };
}>;
//# sourceMappingURL=notificationService.d.ts.map