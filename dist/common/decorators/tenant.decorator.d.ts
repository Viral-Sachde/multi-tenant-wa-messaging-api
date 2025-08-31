import { TenantContext } from '../types/tenant-context.interface';
export declare const Tenant: (...dataOrPipes: (import("@nestjs/common").PipeTransform<any, any> | import("@nestjs/common").Type<import("@nestjs/common").PipeTransform<any, any>> | keyof TenantContext)[]) => ParameterDecorator;
