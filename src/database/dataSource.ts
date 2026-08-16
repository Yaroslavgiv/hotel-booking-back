import { DataSource, DataSourceOptions } from 'typeorm';
import { Hotel } from '../models/Hotel';
import { Room } from '../models/Room';
import { Booking } from '../models/Booking';

import { InitialSchema1720000000000 } from './migrations/1720000000000-InitialSchema';

const entities = [Hotel, Room, Booking];

export function createDataSourceOptions(
  environment: NodeJS.ProcessEnv = process.env
): DataSourceOptions {
  if (environment.DATABASE_TYPE === 'postgres') {
    if (!environment.DATABASE_URL) {
      throw new Error('DATABASE_URL is required when DATABASE_TYPE=postgres');
    }

    return {
      type: 'postgres',
      url: environment.DATABASE_URL,
      entities,
      migrations: [InitialSchema1720000000000],
      migrationsRun: environment.RUN_MIGRATIONS !== 'false',
      synchronize: false,
      logging: environment.DATABASE_LOGGING === 'true',
      ssl:
        environment.DATABASE_SSL === 'true'
          ? { rejectUnauthorized: environment.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' }
          : false,
    };
  }

  return {
    type: 'better-sqlite3',
    database: environment.DATABASE_PATH || './hotel_booking.db',
    entities,
    synchronize: environment.DATABASE_SYNCHRONIZE !== 'false',
    logging: environment.DATABASE_LOGGING === 'true',
  };
}

export const AppDataSource = new DataSource(createDataSourceOptions());
