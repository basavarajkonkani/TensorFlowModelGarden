# Backend Scripts

This directory contains utility scripts for database management and maintenance.

## Available Scripts

### seed.js

Populates the database with sample data for development and testing.

**Usage:**
```bash
npm run seed
```

**What it does:**
- Clears all existing models and users
- Inserts 12 sample TensorFlow models
- Creates admin and test user accounts

**Output:**
- 12 models across 3 categories (official, research, community)
- 4 models with demo capability
- Admin user: `admin@tfgarden.com` / `Admin123!`
- Test user: `test@example.com` / `Test123!`

**⚠️ Warning:** This script deletes all existing data. Only use in development!

For detailed documentation, see `../SEED_DATA.md`

## Adding New Scripts

When adding new scripts to this directory:

1. Create the script file (e.g., `migrate.js`)
2. Add a corresponding npm script in `package.json`
3. Document the script in this README
4. Include error handling and clear console output
5. Use the existing database connection from `../config/db.js`

## Best Practices

- Always use environment variables for configuration
- Include clear console output with emojis for better readability
- Handle errors gracefully with try-catch blocks
- Exit with appropriate exit codes (0 for success, 1 for error)
- Document any prerequisites or dependencies
- Test scripts thoroughly before committing
