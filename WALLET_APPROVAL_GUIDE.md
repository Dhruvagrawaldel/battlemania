# Wallet Approval System - Setup Guide

## Overview
The wallet approval system allows users to deposit money into their wallet. When a user submits a deposit request, it goes to **pending** status. The admin must approve it from the admin portal, and once approved, the money automatically appears in the user's wallet.

## How It Works

### 1. User Submits Deposit Request
- User goes to **My Wallet** page
- Clicks **"Add Money"**
- Enters the amount (minimum ₹100)
- Transfers money to the displayed UPI ID
- Enters the UTR/Transaction Reference
- Provides proof screenshot URL (optional)
- Submits the request
- Status: **Pending** ✅

### 2. Admin Reviews and Approves
- Admin goes to **Admin Portal → Payments**
- Sees all pending deposit requests
- Clicks on a transaction to view details
- Verifies the payment proof
- Clicks **Approve** button
- Transaction status changes to **Completed** ✅

### 3. Money Added to User Wallet
- When admin approves, the system automatically:
  - Updates transaction status to "completed"
  - Triggers balance recalculation
  - Adds the deposit amount to user's wallet balance
- User sees updated balance in their wallet page ✅

## Setup Required

### Option 1: Run the SQL Setup File
1. Go to your **Supabase Dashboard**
2. Open **SQL Editor**
3. Copy and paste the contents of **`WALLET_APPROVAL_SETUP.sql`**
4. Run the SQL
5. You should see: "✅ Wallet Approval System is now fully configured!"

### Option 2: Run Existing Fix Files
If you've already run some fix files, make sure these are executed:
- `SOLID_WALLET_FIX.sql` - Contains the trigger and balance recalculation
- `MASTER_WALLET_FIX.sql` - Contains the deposit approval RPC function

## Database Components

The system uses these key components:

| Component | Purpose |
|-----------|---------|
| `wallet_transactions` | Stores all deposit/withdrawal requests |
| `user_wallets` | Stores user balances |
| `process_deposit_approval` | RPC function to approve deposits |
| `recalculate_user_balance` | Calculates balance from completed transactions |
| `tr_wallet_auto_sync` | Trigger that fires on transaction changes |

## Testing the Flow

### Test as User:
1. Login as a regular user
2. Go to Wallet page
3. Click "Add Money"
4. Enter amount (e.g., ₹500)
5. Enter a dummy UTR (e.g., "TEST123456")
6. Submit the request
7. You should see "Deposit request submitted! Admin will verify soon."
8. The transaction should show as "Pending"

### Test as Admin:
1. Login as admin
2. Go to Admin Portal → Payments
3. Find the pending deposit
4. Click on it to view details
5. Click "Approve"
6. The transaction status should change to "Approved"

### Verify User Balance:
1. Login as the user again
2. Go to Wallet page
3. Check the balance - it should now include the deposited amount!

## Troubleshooting

### Issue: Balance not updating after approval
**Solution:** 
1. Check if the trigger is attached: Run in SQL Editor:
```sql
SELECT tgname FROM pg_trigger WHERE tgname = 'tr_wallet_auto_sync';
```
If no results, run the SQL setup file again.

2. Check if the RPC function exists:
```sql
SELECT proname FROM pg_proc WHERE proname = 'process_deposit_approval';
```

### Issue: User can't see their transaction
**Solution:** Check RLS policies on wallet_transactions table.

### Issue: Admin can't approve
**Solution:** Make sure the admin has proper permissions and the RPC function has execute permission:
```sql
GRANT EXECUTE ON FUNCTION public.process_deposit_approval TO authenticated;
```

## Flow Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   User      │     │  Creates    │     │   Admin     │     │  Balance   │
│   Adds      │────▶│  Deposit   │────▶│  Approves  │────▶│  Updated   │
│   Money     │     │  Request   │     │  Deposit   │     │  ✅        │
└─────────────┘     │ (pending)  │     │ (completed)│     └─────────────┘
                    └─────────────┘     └─────────────┘
```

## Files Modified
- `src/lib/admin-actions.ts` - Added email fetching for admin view
- `WALLET_APPROVAL_SETUP.sql` - New database setup file
