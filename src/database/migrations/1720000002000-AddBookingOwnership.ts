import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBookingOwnership1720000002000 implements MigrationInterface {
  name = 'AddBookingOwnership1720000002000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "users" ("name", "email", "passwordHash", "role")
      VALUES ('Legacy bookings', 'legacy-bookings@system.local', 'disabled', 'ADMIN')
      ON CONFLICT ("email") DO NOTHING
    `);
    await queryRunner.query(`ALTER TABLE "bookings" ADD COLUMN "userId" integer`);
    await queryRunner.query(`
      UPDATE "bookings"
      SET "userId" = (
        SELECT "id" FROM "users" WHERE "email" = 'legacy-bookings@system.local'
      )
    `);
    await queryRunner.query(`ALTER TABLE "bookings" ALTER COLUMN "userId" SET NOT NULL`);
    await queryRunner.query(`
      ALTER TABLE "bookings"
      ADD CONSTRAINT "FK_bookings_user"
      FOREIGN KEY ("userId") REFERENCES "users"("id")
      ON DELETE RESTRICT
    `);
    await queryRunner.query(`CREATE INDEX "IDX_bookings_userId" ON "bookings" ("userId")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_bookings_userId"`);
    await queryRunner.query(`ALTER TABLE "bookings" DROP CONSTRAINT "FK_bookings_user"`);
    await queryRunner.query(`ALTER TABLE "bookings" DROP COLUMN "userId"`);
    await queryRunner.query(`DELETE FROM "users" WHERE "email" = 'legacy-bookings@system.local'`);
  }
}
