import type { QueryInterface } from 'sequelize';

type MigrationContext = {
  context: QueryInterface;
};

export async function up({ context }: MigrationContext): Promise<void> {
  await context.addConstraint('roles', {
    fields: ['created_by'],
    type: 'foreign key',
    name: 'fk_roles_created_by',
    references: {
      table: 'users',
      field: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  });

  await context.addConstraint('roles', {
    fields: ['updated_by'],
    type: 'foreign key',
    name: 'fk_roles_updated_by',
    references: {
      table: 'users',
      field: 'id',
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL',
  });
}

export async function down({ context }: MigrationContext): Promise<void> {
  await context.removeConstraint('roles', 'fk_roles_updated_by');
  await context.removeConstraint('roles', 'fk_roles_created_by');
}