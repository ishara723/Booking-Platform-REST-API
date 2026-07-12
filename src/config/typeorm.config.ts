import { DataSource, DataSourceOptions } from 'typeorm';
import { BookingEntity } from '../bookings/entities/booking.entity';
import { ServiceEntity } from '../services/entities/service.entity';
import { UserEntity } from '../users/entities/user.entity';

type TypeOrmEnv = Record<string, string | undefined>;

export const createTypeOrmOptions = (
  env: TypeOrmEnv = process.env,
  includeMigrations = false,
): DataSourceOptions => {
  const databaseUrl = env.DATABASE_URL;
  const sslEnabled = env.DATABASE_SSL === 'true';

  return {
    type: 'postgres',
    url: databaseUrl,
    host: databaseUrl ? undefined : (env.DB_HOST ?? 'localhost'),
    port: databaseUrl ? undefined : Number(env.DB_PORT ?? 5432),
    username: databaseUrl ? undefined : (env.DB_USERNAME ?? 'postgres'),
    password: databaseUrl ? undefined : (env.DB_PASSWORD ?? 'postgres'),
    database: databaseUrl ? undefined : (env.DB_NAME ?? 'booking'),
    ssl: sslEnabled ? { rejectUnauthorized: false } : undefined,
    entities: [UserEntity, ServiceEntity, BookingEntity],
    synchronize: false,
    logging: false,
    migrations: includeMigrations
      ? ['migrations/*{.ts,.js}', 'src/migrations/*{.ts,.js}']
      : [],
  };
};

export default new DataSource(createTypeOrmOptions(process.env, true));
