import 'dotenv/config';

import { Sequelize } from 'sequelize-typescript';
import { Umzug, SequelizeStorage } from 'umzug';
import { fileURLToPath } from 'node:url';

const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  logging: false,
});

const migrationsDirectory = fileURLToPath(
  new URL('./migrations/', import.meta.url),
);

const umzug = new Umzug({
  migrations: {
    glob: ['*.ts', { cwd: migrationsDirectory }],
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

async function main(): Promise<void> {
  const command = process.argv[2] || 'up';

  try {
    await sequelize.authenticate();

    console.log('Database connection established.');

    switch (command) {
      case 'up':
        await umzug.up();
        break;

      case 'down':
        await umzug.down();
        break;

      case 'status': {
        const executed = await umzug.executed();
        const pending = await umzug.pending();

        console.log('\nExecuted migrations:');
        executed.forEach(({ name }) => console.log(`✓ ${name}`));

        console.log('\nPending migrations:');
        pending.forEach(({ name }) => console.log(`- ${name}`));
        break;
      }

      default:
        throw new Error(`Unknown command: ${command}`);
    }
  } finally {
    await sequelize.close();
  }
}

main().catch((error: unknown) => {
  console.error('Migration failed:', error);
  process.exitCode = 1;
});