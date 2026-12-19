
import bcrypt from 'bcrypt';

import { sequelize } from '../database.js';
import { Role } from '../models/role.model.js';
import { User } from '../models/user.model.js';

async function seedAdmin(): Promise<void> {
  try {
    await sequelize.authenticate();

    console.log('Database connection established.');

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminMobileNumber = process.env.ADMIN_MOBILE_NUMBER;

    if (!adminEmail || !adminPassword) {
      throw new Error(
        'ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env',
      );
    }

    // Create System Admin role if it does not exist.
    const [adminRole] = await Role.findOrCreate({
      where: { name: 'System Admin' },
      defaults: {
        name: 'System Admin',
        permissions: ['*'],
        is_system: true,
      },
    });

    // Ensure the System Admin role has system privileges.
    if (!adminRole.is_system) {
      await adminRole.update({
        is_system: true,
        permissions: ['*'],
      });
    }

    // Check whether the admin user already exists.
    const existingAdmin = await User.findOne({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      console.log(`Admin already exists: ${adminEmail}`);
      return;
    }

    // Hash admin password.
    const hashedPassword = await bcrypt.hash(
      adminPassword,
      Number(process.env.BCRYPT_ROUNDS || 12),
    );

    // Create admin user.
    await User.create({
      name: 'System Admin',
      email: adminEmail,
      password: hashedPassword,
      mobile_number: adminMobileNumber || null,
      status: 'active',
      role_id: adminRole.id,
    });

    console.log(`Admin created successfully: ${adminEmail}`);
  } finally {
    await sequelize.close();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error('Admin seed failed:', error);
  process.exitCode = 1;
});
