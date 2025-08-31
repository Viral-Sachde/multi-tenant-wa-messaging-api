import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTenantDto {
  @ApiProperty({
    example: 'Acme Corporation',
    description: 'Tenant company name',
    minLength: 2,
  })
  @IsString()
  @MinLength(2)
  name: string;
}