# Calculator App Setup Guide

## Database Setup

Before using the application, you need to set up the database schema in your Supabase project.

### Step 1: Access Supabase SQL Editor

1. Go to your Supabase project dashboard: https://0ec90b57d6e95fcbda19832f.supabase.co
2. Navigate to the **SQL Editor** from the left sidebar
3. Create a new query

### Step 2: Run the Migration

Copy and paste the contents of `supabase/migrations/20250101000000_create_calculations_table.sql` into the SQL Editor and click **Run**.

This will:
- Create the `calculations` table
- Set up Row Level Security (RLS) policies
- Create necessary indexes for performance

### Step 3: Enable Email Authentication

1. In your Supabase dashboard, go to **Authentication** > **Providers**
2. Make sure **Email** provider is enabled
3. Under **Email Auth** settings, disable "Confirm email" if you want instant access (optional)

## Using the Application

Once the database is set up, you can:

1. **Sign Up**: Create a new account with email and password
2. **Sign In**: Access your account
3. **Calculator**: Perform calculations that are automatically saved
4. **Dashboard**: View statistics and recent calculations with filters
5. **History**: Browse all past calculations with delete options

## Features

- **Secure Authentication**: Email/password login with session management
- **Calculator**: Basic arithmetic operations (addition, subtraction, multiplication, division)
- **Auto-Save**: Every calculation is automatically saved to your history
- **Dashboard**: Overview with total calculations, operation breakdown, and filters
- **History Management**: View, filter, and delete individual or all calculations
- **User Isolation**: Each user only sees their own data (enforced by RLS)
