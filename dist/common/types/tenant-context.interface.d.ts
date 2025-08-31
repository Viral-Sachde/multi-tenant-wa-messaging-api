import { UserRole } from './user-roles.enum';
export interface TenantContext {
    userId: string;
    tenantId: string;
    role: UserRole;
    email: string;
}
