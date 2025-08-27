# Environment Variables Setup

Your project requires the following environment variables to run properly.

## Required Environment Variables

### 1. SESSION_SECRET
- **Purpose**: Used for session management and authentication
- **Example**: `SESSION_SECRET=your-super-secret-session-key-change-this-in-production`
- **Security**: Use a long, random string in production (at least 32 characters)

### 2. DATABASE_URL
- **Purpose**: Database connection string for PostgreSQL
- **Examples**:
  - Local PostgreSQL: `DATABASE_URL=postgresql://username:password@localhost:5432/mergemaster_db`
  - Neon DB: `DATABASE_URL=postgresql://username:password@ep-xxx.us-east-1.aws.neon.tech/neondb`
  - Replace with your actual database credentials

### 3. NODE_ENV
- **Purpose**: Application environment mode
- **Values**: `development` or `production`
- **Example**: `NODE_ENV=development`

## Setup Instructions

### Option 1: Create .env file (Recommended)
1. Create a file named `.env` in your project root
2. Add the following content:

```env
SESSION_SECRET=your-super-secret-session-key-change-this-in-production
DATABASE_URL=postgresql://username:password@localhost:5432/mergemaster_db
NODE_ENV=development
```

### Option 2: Set in Windows Environment (Alternative)
1. Open PowerShell as Administrator
2. Set the variables:
```powershell
$env:SESSION_SECRET="your-super-secret-session-key"
$env:DATABASE_URL="postgresql://username:password@localhost:5432/mergemaster_db"
$env:NODE_ENV="development"
```

## What Was Fixed

✅ **Windows Compatibility**: Updated the `start` script in `package.json` to use `cross-env` instead of Unix syntax
✅ **Cross-platform Support**: Installed `cross-env` package for consistent environment variable handling

## Next Steps

1. Create your `.env` file with actual values
2. Set up your PostgreSQL database
3. Run `npm run db:push` to set up the database schema
4. Run `npm run dev` to start development server

## Security Notes

- Never commit your `.env` file to version control
- Use strong, unique values for `SESSION_SECRET` in production
- Keep your database credentials secure 