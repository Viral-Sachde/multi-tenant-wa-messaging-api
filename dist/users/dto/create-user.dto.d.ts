import { UserRole } from '../../common/types/user-roles.enum';
export declare class CreateUserDto {
    email: string;
    password: string;
    role: UserRole;
}
