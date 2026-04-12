# FIX: "No Transactions Found" in Admin Portal

## Problem
The admin portal shows "No Transactions Found" because of a database relationship error:
```
Could not find a relationship between 'wallet_transactions' and 'profiles'
```

## Solution Steps

### Step 1: Run the SQL Fix in Supabase

1. **Open Supabase Dashboard**
   - Go to your Supabase project
   - Click on "SQL Editor" in the left sidebar

2. **Run the fix_relationship.sql script**
   - Copy the contents of `fix_relationship.sql`
   - Paste into the SQL Editor
   - Click "Run" or press Ctrl+Enter

3. **Verify the fix worked**
   - You should see output showing the foreign key relationship
   - Check that the last query shows your transactions

### Step 2: Verify the Fix

After running the SQL, check:

```sql
-- This should return your foreign key relationship
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name = 'wallet_transactions'
  AND kcu.column_name = 'user_id';
```

Expected result:
```
table_name: wallet_transactions
column_name: user_id
foreign_table_name: profiles
```

### Step 3: Refresh the Admin Portal

1. Go back to your browser
2. Refresh the admin portal page: `http://localhost:3000/admin/payments`
3. Transactions should now appear!

## What the Fix Does

The SQL script:
1. ✅ Drops the old foreign key constraint (if it exists)
2. ✅ Recreates the foreign key pointing to `profiles` table
3. ✅ Creates an index for better performance
4. ✅ Verifies the relationship is correct

## Alternative: Manual Fix in Supabase UI

If you prefer using the UI:

1. Go to **Table Editor** → **wallet_transactions**
2. Click on the **user_id** column
3. Under "Foreign Key Relation":
   - Table: `profiles`
   - Column: `id`
   - On Delete: `CASCADE`
4. Save changes

## Troubleshooting

### Still seeing "No Transactions Found"?

**Check 1: Do you have any transactions?**
```sql
SELECT COUNT(*) FROM wallet_transactions;
```

If count is 0, you need to create a test transaction first.

**Check 2: Is your user an admin?**
```sql
SELECT username, role FROM profiles WHERE id = auth.uid();
```

Should show `role: admin`

**Check 3: Check browser console**
- Open DevTools (F12)
- Look for errors in the Console tab
- Check Network tab for failed requests

### Creating a Test Transaction

If you have no transactions, create one:

```sql
-- First, get your user ID
SELECT id, username FROM profiles LIMIT 1;

-- Create a test deposit (replace USER_ID_HERE)
INSERT INTO wallet_transactions (user_id, type, amount, status)
VALUES ('USER_ID_HERE', 'deposit', 100, 'pending');
```

## Code Changes Made

I've also updated the code to explicitly reference the foreign key:
- File: `src/lib/admin-actions.ts`
- Changed: `profiles!inner` → `profiles!wallet_transactions_user_id_fkey`
- This makes the relationship explicit and more reliable

## Next Steps

After fixing:
1. ✅ Admin portal should show all user transactions
2. ✅ You can approve/reject deposits
3. ✅ You can process withdrawals
4. ✅ Real-time updates should work
