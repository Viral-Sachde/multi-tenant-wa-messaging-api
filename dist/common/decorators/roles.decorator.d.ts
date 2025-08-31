import { UserRole } from '../types/user-roles.enum';
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: (UserRole | string)[]) => import("@nestjs/common").CustomDecorator<string>;
