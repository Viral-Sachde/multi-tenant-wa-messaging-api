import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantsService {
  constructor(private prisma: PrismaService) {}

  async create(createTenantDto: CreateTenantDto) {
    return this.prisma.tenant.create({
      data: createTenantDto,
    });
  }

  async findOne(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            wahaSessions: true,
            messages: true,
          },
        },
      },
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID ${id} not found`);
    }

    return tenant;
  }

  async update(id: string, updateTenantDto: UpdateTenantDto) {
    try {
      return await this.prisma.tenant.update({
        where: { id },
        data: updateTenantDto,
      });
    } catch (error) {
      throw new NotFoundException(`Tenant with ID ${id} not found`);
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.tenant.delete({
        where: { id },
      });
    } catch (error) {
      throw new NotFoundException(`Tenant with ID ${id} not found`);
    }
  }
}