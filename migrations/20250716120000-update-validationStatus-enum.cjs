'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      // PostgreSQL: convert STRING->ENUM safely
      if (queryInterface.sequelize.options.dialect === 'postgres') {
        // 1. Create the new enum type if it doesn't exist yet
        await queryInterface.sequelize.query(
          `DO $$
             BEGIN
               IF NOT EXISTS (
                 SELECT 1 FROM pg_type WHERE typname = 'enum_Reports_validationStatus'
               ) THEN
                 CREATE TYPE "enum_Reports_validationStatus" AS ENUM('valid','hoax','diragukan');
               END IF;
             END$$;`,
          { transaction }
        );

        // 2. Migrate any existing invalid values to a valid default
        await queryInterface.sequelize.query(
          `UPDATE "Reports"
             SET "validationStatus" = 'diragukan'
             WHERE "validationStatus" NOT IN ('valid','hoax','diragukan');`,
          { transaction }
        );

        // 3. Drop the old default so the ALTER TYPE won't choke on it
        await queryInterface.sequelize.query(
          `ALTER TABLE "Reports"
             ALTER COLUMN "validationStatus" DROP DEFAULT;`,
          { transaction }
        );

        // 4. Alter the column type, casting via text
        await queryInterface.sequelize.query(
          `ALTER TABLE "Reports"
             ALTER COLUMN "validationStatus"
             TYPE "enum_Reports_validationStatus"
             USING "validationStatus"::text::"enum_Reports_validationStatus";`,
          { transaction }
        );

        // 5. Re‐set a proper default
        await queryInterface.sequelize.query(
          `ALTER TABLE "Reports"
             ALTER COLUMN "validationStatus" SET DEFAULT 'diragukan';`,
          { transaction }
        );
      } else {
        // Other dialects: overwrite via changeColumn
        await queryInterface.changeColumn(
          'Reports',
          'validationStatus',
          {
            type: Sequelize.ENUM('valid','hoax','diragukan'),
            allowNull: false,
            defaultValue: 'diragukan'
          },
          { transaction }
        );
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.transaction(async (transaction) => {
      if (queryInterface.sequelize.options.dialect === 'postgres') {
        // Revert back to STRING + default 'unknown'
        await queryInterface.changeColumn(
          'Reports',
          'validationStatus',
          {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: 'unknown'
          },
          { transaction }
        );
        // Drop the enum type
        await queryInterface.sequelize.query(
          `DROP TYPE IF EXISTS "enum_Reports_validationStatus";`,
          { transaction }
        );
      } else {
        // Other dialects: revert to STRING
        await queryInterface.changeColumn(
          'Reports',
          'validationStatus',
          {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: 'unknown'
          },
          { transaction }
        );
      }
    });
  }
};
