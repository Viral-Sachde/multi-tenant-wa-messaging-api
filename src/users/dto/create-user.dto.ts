import { IsEmail, IsString, MinLength, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../common/types/user-roles.enum';

export class CreateUserDto {
  @ApiProperty({
    example: 'manager@demo.com',
    description: 'User email address',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'password123',
    description: 'User password',
    minLength: 6,
  })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({
    enum: UserRole,
    example: UserRole.MANAGER,
    description: 'User role within the tenant',
  })
  @IsEnum(UserRole)
  role: UserRole;
}