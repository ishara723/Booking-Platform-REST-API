import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BookingsService } from './bookings.service';
import { BookingEntity } from './entities/booking.entity';
import { ServiceEntity } from '../services/entities/service.entity';

const bookingsRepositoryMock = {
  create: jest.fn(),
  save: jest.fn(),
  findOneBy: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const servicesRepositoryMock = {
  findOneBy: jest.fn(),
};

describe('BookingsService', () => {
  let service: BookingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: getRepositoryToken(BookingEntity),
          useValue: bookingsRepositoryMock,
        },
        {
          provide: getRepositoryToken(ServiceEntity),
          useValue: servicesRepositoryMock,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
