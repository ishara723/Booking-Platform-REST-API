import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { CreateServiceDto } from './dto/create-service.dto';
import { ListServicesQueryDto } from './dto/list-services-query.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceEntity } from './entities/service.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(ServiceEntity)
    private readonly servicesRepository: Repository<ServiceEntity>,
  ) {}

  async create(createServiceDto: CreateServiceDto): Promise<ServiceEntity> {
    const service = this.servicesRepository.create(createServiceDto);
    return this.servicesRepository.save(service);
  }

  async findAll(query: ListServicesQueryDto) {
    const { page = 1, limit = 10, search } = query;
    const where = search
      ? [{ title: ILike(`%${search}%`) }, { description: ILike(`%${search}%`) }]
      : undefined;

    const [items, total] = await this.servicesRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return this.buildPaginatedResponse(items, total, page, limit);
  }

  async findOne(id: number): Promise<ServiceEntity> {
    const service = await this.servicesRepository.findOneBy({ id });

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} was not found.`);
    }

    return service;
  }

  async update(
    id: number,
    updateServiceDto: UpdateServiceDto,
  ): Promise<ServiceEntity> {
    const service = await this.servicesRepository.preload({
      id,
      ...updateServiceDto,
    });

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} was not found.`);
    }

    return this.servicesRepository.save(service);
  }

  async remove(id: number): Promise<void> {
    const deleteResult = await this.servicesRepository.delete(id);

    if (!deleteResult.affected) {
      throw new NotFoundException(`Service with ID ${id} was not found.`);
    }
  }

  private buildPaginatedResponse<T>(
    items: T[],
    totalItems: number,
    page: number,
    limit: number,
  ) {
    return {
      data: items,
      meta: {
        totalItems,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(totalItems / limit)),
      },
    };
  }
}
