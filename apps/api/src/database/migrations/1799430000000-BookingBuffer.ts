import type { MigrationInterface, QueryRunner } from 'typeorm'

// A break after a visit (cleaning, sterilising tools): a service sets how long by default and a
// booking keeps its own. The client is told the visit's end (`ends_at`); the master is busy until
// `busy_until` = `ends_at` + the break. Postgres refuses `timestamptz + interval` in a constraint
// (the operator is only STABLE), so a trigger keeps `busy_until` and `bookings_no_overlap` now
// guards it, which also lets staff end a visit at any minute.
export class BookingBuffer1799430000000 implements MigrationInterface {
  name = 'BookingBuffer1799430000000'

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE "services" ADD "buffer_minutes" smallint NOT NULL DEFAULT 0',
    )
    await queryRunner.query(
      'ALTER TABLE "bookings" ADD "buffer_minutes" smallint NOT NULL DEFAULT 0',
    )
    await queryRunner.query('ALTER TABLE "bookings" ADD "busy_until" timestamptz')
    await queryRunner.query('UPDATE "bookings" SET "busy_until" = "ends_at"')
    await queryRunner.query('ALTER TABLE "bookings" ALTER "busy_until" SET NOT NULL')
    await queryRunner.query(`
      CREATE FUNCTION "bookings_set_busy_until"() RETURNS trigger AS $$
      BEGIN
        NEW."busy_until" := NEW."ends_at" + make_interval(mins => NEW."buffer_minutes");
        RETURN NEW;
      END
      $$ LANGUAGE plpgsql`)
    await queryRunner.query(`
      CREATE TRIGGER "bookings_busy_until" BEFORE INSERT OR UPDATE ON "bookings"
      FOR EACH ROW EXECUTE FUNCTION "bookings_set_busy_until"()`)
    await queryRunner.query('ALTER TABLE "bookings" DROP CONSTRAINT "bookings_no_overlap"')
    await queryRunner.query(`
      ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlap" EXCLUDE USING gist (
        "specialist_id" WITH =,
        tstzrange("starts_at", "busy_until") WITH &&
      ) WHERE ("status" = 'confirmed')`)
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "bookings" DROP CONSTRAINT "bookings_no_overlap"')
    await queryRunner.query(`
      ALTER TABLE "bookings" ADD CONSTRAINT "bookings_no_overlap" EXCLUDE USING gist (
        "specialist_id" WITH =,
        tstzrange("starts_at", "ends_at") WITH &&
      ) WHERE ("status" = 'confirmed')`)
    await queryRunner.query('DROP TRIGGER "bookings_busy_until" ON "bookings"')
    await queryRunner.query('DROP FUNCTION "bookings_set_busy_until"()')
    await queryRunner.query('ALTER TABLE "bookings" DROP COLUMN "busy_until"')
    await queryRunner.query('ALTER TABLE "bookings" DROP COLUMN "buffer_minutes"')
    await queryRunner.query('ALTER TABLE "services" DROP COLUMN "buffer_minutes"')
  }
}
