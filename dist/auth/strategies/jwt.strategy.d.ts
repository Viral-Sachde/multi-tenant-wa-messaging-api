import { Strategy } from 'passport-jwt';
import { JwtPayload } from '../../common/types/jwt-payload.interface';
import { JwtConfig } from '../../config/jwt.config';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private jwtConfig;
    constructor(jwtConfig: JwtConfig);
    validate(payload: JwtPayload): Promise<JwtPayload>;
}
export {};
