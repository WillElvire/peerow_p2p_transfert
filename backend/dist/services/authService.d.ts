export declare function toPublicUser(u: {
    _id: unknown;
    email: string;
    name: string;
}): {
    id: string;
    email: string;
    name: string;
};
type RegisterBody = {
    email?: unknown;
    password?: unknown;
    name?: unknown;
};
export declare function register(body: RegisterBody): Promise<{
    token: string;
    user: {
        id: string;
        email: string;
        name: string;
    };
}>;
type LoginBody = {
    email?: unknown;
    password?: unknown;
};
export declare function login(body: LoginBody): Promise<{
    token: string;
    user: {
        id: string;
        email: string;
        name: string;
    };
}>;
export declare function getMe(userId: string | undefined): Promise<{
    user: {
        id: string;
        email: string;
        name: string;
    };
}>;
export declare function updateMe(userId: string | undefined, body: {
    name?: unknown;
}): Promise<{
    user: {
        id: string;
        email: string;
        name: string;
    };
}>;
export {};
//# sourceMappingURL=authService.d.ts.map