# Admin Payment Management Portal - User Guide

## Overview
Your admin portal is **already fully functional** and can be accessed at `/admin/payments`. It allows you to view all user transactions and approve or reject deposit and withdrawal requests.

## Accessing the Admin Portal

### URL
```
http://localhost:3000/admin/payments
```

### Requirements
- You must be logged in as a user with **admin role**
- The `requireAdmin()` function protects the route
- Non-admin users will be redirected

## Features

### 1. **Dashboard Statistics**
The top of the page shows:
- **Pending Deposits**: Total amount and count waiting for approval
- **Pending Withdrawals**: Total amount and count waiting for approval  
- **Approved Today**: Total transactions processed today
- **Platform Revenue**: Estimated 5% commission from today's transactions

### 2. **Transaction Table**
Displays all user transactions with:
- **User Information**: Name, avatar, transaction ID
- **Transaction Type**: Deposit (green) or Withdrawal (red)
- **Amount**: Transaction value in ₹
- **Details**: Payment proof link (for deposits) or UPI/bank details (for withdrawals)
- **Status**: Pending, Completed, or Failed
- **Actions**: Button to view details and process transaction

### 3. **Filtering Options**

#### Status Filter
- **All**: Show all transactions
- **Pending**: Show only pending transactions
- **Completed**: Show only approved transactions
- **Failed**: Show only rejected transactions

#### Type Filter
- **All**: Show both deposits and withdrawals
- **Deposits**: Show only deposit transactions
- **Withdrawals**: Show only withdrawal transactions

#### Search
Search by:
- User name
- User email
- Transaction ID

### 4. **Processing Transactions**

#### To Approve a Deposit:
1. Click the arrow button on the transaction row
2. Review the payment proof image
3. Check the UTR/transaction reference
4. Optionally add an approval note
5. Click **"Approve"** button
6. The user's wallet balance will be automatically credited

#### To Approve a Withdrawal:
1. Click the arrow button on the transaction row
2. Review the UPI/bank details
3. **Manually transfer the money** to the user's account
4. Optionally add a processing note
5. Click **"Approve"** button
6. The transaction will be marked as completed

#### To Reject a Transaction:
1. Click the arrow button on the transaction row
2. Click **"Reject"** button
3. Enter a reason for rejection (required)
4. Click **"Confirm Reject"**
5. For withdrawals: The amount will be refunded to user's wallet
6. User will receive a notification with the rejection reason

### 5. **Real-time Updates**
- The page automatically refreshes when new transactions are created
- Look for the **"Live"** indicator (green dot) in the header
- No need to manually refresh the page

## Transaction Flow

### Deposit Flow:
1. User submits deposit request with payment proof
2. Transaction appears in admin portal as "Pending"
3. Admin reviews proof and approves/rejects
4. If approved: User's wallet balance increases
5. If rejected: User sees rejection reason

### Withdrawal Flow:
1. User requests withdrawal (balance is immediately deducted)
2. Transaction appears in admin portal as "Pending"
3. Admin reviews bank details and transfers money manually
4. Admin approves the transaction
5. If rejected: Amount is refunded to user's wallet

## Important Notes

⚠️ **For Withdrawals**: 
- The user's balance is **already deducted** when they request withdrawal
- You must **manually transfer** the money to their account before approving
- If you reject, the money will be **automatically refunded** to their wallet

✅ **For Deposits**:
- User's balance is **not credited** until you approve
- Always verify the payment proof before approving
- Check the UTR number matches the proof

## Troubleshooting

### Can't access admin portal?
- Ensure you're logged in
- Check your user role is set to 'admin' in the database
- Check the `profiles` table: `role` column should be 'admin'

### Transactions not showing?
- Check the filters - you might have a filter active
- Verify transactions exist in `wallet_transactions` table
- Check browser console for errors

### Real-time not working?
- Check the "Live" indicator - should be green
- Ensure Supabase Realtime is enabled for `wallet_transactions` table
- Check browser console for subscription errors
