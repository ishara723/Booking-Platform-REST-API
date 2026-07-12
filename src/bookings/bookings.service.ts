import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ServiceEntity } from '../services/entities/service.entity';
import { BookingEntity } from './entities/booking.entity';
import { BookingStatus } from './enums/booking-status.enum';
import { CreateBookingDto } from './dto/create-booking.dto';
import { ListBookingsQueryDto } from './dto/list-bookings-query.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingsRepository: Repository<BookingEntity>,
    @InjectRepository(ServiceEntity)
    private readonly servicesRepository: Repository<ServiceEntity>,
  ) {}

  async create(createBookingDto: CreateBookingDto): Promise<BookingEntity> {
    const service = await this.servicesRepository.findOneBy({
      id: createBookingDto.serviceId,
    });

    if (!service) {
      throw new NotFoundException(
        `Service with ID ${createBookingDto.serviceId} was not found.`,
      );
    }

    this.assertFutureDate(createBookingDto.bookingDate);

    const duplicateBooking = await this.bookingsRepository.findOneBy({
      serviceId: createBookingDto.serviceId,
      bookingDate: createBookingDto.bookingDate,
      bookingTime: createBookingDto.bookingTime,
    });

    if (duplicateBooking) {
      throw new ConflictException(
        'A booking already exists for this service, date, and time.',
      );
    }

    const booking = this.bookingsRepository.create({
      ...createBookingDto,
      customerEmail: createBookingDto.customerEmail.trim().toLowerCase(),
      status: BookingStatus.PENDING,
    });

    return this.bookingsRepository.save(booking);
  }

  async findAll(query: ListBookingsQueryDto) {
    const { page = 1, limit = 10, search, status } = query;
    const queryBuilder = this.bookingsRepository
      .createQueryBuilder('booking')
      .leftJoinAndSelect('booking.service', 'service')
      .orderBy('booking.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (status) {
      queryBuilder.andWhere('booking.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(booking.customerName ILIKE :search OR booking.customerEmail ILIKE :search OR booking.customerPhone ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [items, total] = await queryBuilder.getManyAndCount();

    return this.buildPaginatedResponse(items, total, page, limit);
  }

  async findOne(id: number): Promise<BookingEntity> {
    const booking = await this.bookingsRepository.findOne({ where: { id } });

    if (!booking) {
      throw new NotFoundException(`Booking with ID ${id} was not found.`);
    }

    return booking;
  }

  async updateStatus(
    id: number,
    updateBookingStatusDto: UpdateBookingStatusDto,
  ): Promise<BookingEntity> {
    const booking = await this.findOne(id);

    if (
      booking.status === BookingStatus.CANCELLED &&
      updateBookingStatusDto.status === BookingStatus.COMPLETED
    ) {
      throw new BadRequestException(
        'Cancelled bookings cannot be marked as completed.',
      );
    }

    if (updateBookingStatusDto.status === BookingStatus.CANCELLED) {
      throw new BadRequestException(
        'Use the cancel booking endpoint to cancel a booking.',
      );
    }

    booking.status = updateBookingStatusDto.status;
    return this.bookingsRepository.save(booking);
  }

  async cancelBooking(id: number): Promise<BookingEntity> {
    const booking = await this.findOne(id);

    booking.status = BookingStatus.CANCELLED;
    return this.bookingsRepository.save(booking);
  }

  private assertFutureDate(bookingDate: string): void {
    const requestedDate = new Date(`${bookingDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (requestedDate < today) {
      throw new BadRequestException('Booking dates cannot be in the past.');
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
