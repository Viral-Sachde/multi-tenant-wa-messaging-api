export declare enum MessageDirection {
    IN = "IN",
    OUT = "OUT"
}
export declare class MessageFilterDto {
    page?: number;
    limit?: number;
    phone?: string;
    direction?: MessageDirection;
    sessionId?: string;
}
