import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { TenantContext } from '../common/types/tenant-context.interface';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    create(createUserDto: CreateUserDto, tenant: TenantContext): Promise<{
        tenant: {
            name: string;
            id: string;
        };
        email: string;
        id: string;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findMe(userId: string): Promise<{
        tenant: {
            name: string;
            id: string;
        };
        email: string;
        id: string;
        role: import(".prisma/client").$Enums.UserRole;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
