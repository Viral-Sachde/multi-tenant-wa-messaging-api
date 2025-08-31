export declare enum WahaEngine {
    WEBJS = "WEBJS",
    NOWEB = "NOWEB"
}
export declare class CreateSessionDto {
    name: string;
    engine?: WahaEngine;
    webhook?: string;
}
