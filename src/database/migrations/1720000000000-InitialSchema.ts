import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class InitialSchema1720000000000 implements MigrationInterface {
  name = 'InitialSchema1720000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'hotels',
        columns: [
          { name: 'id', type: 'integer', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'name', type: 'varchar' },
          { name: 'address', type: 'varchar' },
          { name: 'description', type: 'text', isNullable: true },
        ],
      })
    );

    await queryRunner.createTable(
      new Table({
        name: 'rooms',
        columns: [
          { name: 'id', type: 'integer', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'number', type: 'varchar' },
          { name: 'type', type: 'varchar' },
          { name: 'price', type: 'decimal', precision: 10, scale: 2 },
          { name: 'hotelId', type: 'integer' },
        ],
      })
    );

    await queryRunner.createTable(
      new Table({
        name: 'bookings',
        columns: [
          { name: 'id', type: 'integer', isPrimary: true, isGenerated: true, generationStrategy: 'increment' },
          { name: 'guestName', type: 'varchar' },
          { name: 'guestEmail', type: 'varchar' },
          { name: 'checkIn', type: 'date' },
          { name: 'checkOut', type: 'date' },
          { name: 'roomId', type: 'integer' },
          { name: 'isActive', type: 'boolean', default: true },
          { name: 'createdAt', type: 'timestamp', default: 'CURRENT_TIMESTAMP' },
        ],
      })
    );

    await queryRunner.createForeignKeys('rooms', [
      new TableForeignKey({
        name: 'FK_rooms_hotel',
        columnNames: ['hotelId'],
        referencedTableName: 'hotels',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    ]);
    await queryRunner.createForeignKeys('bookings', [
      new TableForeignKey({
        name: 'FK_bookings_room',
        columnNames: ['roomId'],
        referencedTableName: 'rooms',
        referencedColumnNames: ['id'],
        onDelete: 'CASCADE',
      }),
    ]);

    await queryRunner.createIndices('rooms', [
      new TableIndex({ name: 'IDX_rooms_hotelId', columnNames: ['hotelId'] }),
      new TableIndex({
        name: 'UQ_rooms_hotelId_number',
        columnNames: ['hotelId', 'number'],
        isUnique: true,
      }),
    ]);
    await queryRunner.createIndex(
      'bookings',
      new TableIndex({
        name: 'IDX_bookings_room_active_dates',
        columnNames: ['roomId', 'isActive', 'checkIn', 'checkOut'],
      })
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('bookings', true);
    await queryRunner.dropTable('rooms', true);
    await queryRunner.dropTable('hotels', true);
  }
}
