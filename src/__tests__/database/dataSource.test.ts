import { createDataSourceOptions } from '../../database/dataSource';

describe('createDataSourceOptions', () => {
  it('uses SQLite for local development by default', () => {
    const options = createDataSourceOptions({});

    expect(options.type).toBe('better-sqlite3');
    expect(options.synchronize).toBe(true);
  });

  it('builds a migration-based PostgreSQL configuration', () => {
    const options = createDataSourceOptions({
      DATABASE_TYPE: 'postgres',
      DATABASE_URL: 'postgresql://user:password@database:5432/hotel_booking',
      RUN_MIGRATIONS: 'true',
    });

    expect(options.type).toBe('postgres');
    expect(options.synchronize).toBe(false);
    expect(options.migrationsRun).toBe(true);
  });

  it('requires DATABASE_URL for PostgreSQL', () => {
    expect(() => createDataSourceOptions({ DATABASE_TYPE: 'postgres' })).toThrow(
      'DATABASE_URL is required when DATABASE_TYPE=postgres'
    );
  });
});
