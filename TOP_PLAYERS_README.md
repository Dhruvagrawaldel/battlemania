# Top Players Section - Admin Portal

## Overview
The Top Players section provides comprehensive analytics and leaderboard functionality for the admin portal, allowing administrators to view and analyze player performance across multiple metrics.

## Features

### 1. **Player Statistics Dashboard**
- **Total Players**: Count of all registered players (excluding admins)
- **Active Players**: Players with transactions in the last 7 days
- **Total Wallet Value**: Sum of all player wallet balances
- **Players with Balance**: Count of players with balance > 0

### 2. **Leaderboard Rankings**
Players can be ranked by three different criteria:
- **Balance**: Sorted by current wallet balance (default)
- **Transactions**: Sorted by total number of transactions
- **Wins**: Sorted by match wins and win rate

### 3. **Player Metrics**
Each player entry displays:
- **Rank**: Visual rank indicator (Crown for #1, Medal for #2, Award for #3)
- **Player Info**: Avatar, username, and full name
- **Wallet Balance**: Current balance with currency formatting
- **Transactions**: Total number of wallet transactions
- **Total Deposits**: Sum of all completed deposits
- **Total Withdrawals**: Sum of all completed withdrawals
- **Matches**: Wins/Total matches played
- **Win Rate**: Visual progress bar showing percentage

## Files Created

### 1. `/src/lib/admin-player-actions.ts`
Server actions for fetching player data:
- `getTopPlayers(limit, sortBy)`: Fetches top players with comprehensive stats
- `getPlayerStats()`: Fetches aggregate player statistics

### 2. `/src/components/admin/top-players.tsx`
Client component for displaying the leaderboard:
- Interactive sorting buttons
- Responsive table layout
- Visual rank indicators
- Empty state handling

### 3. `/src/app/admin/page.tsx` (Modified)
Updated to include the Top Players section between stats cards and live users monitor.

## Database Tables Used
- `profiles`: User profile information
- `user_wallets`: Wallet balances
- `wallet_transactions`: Transaction history
- `team_members`: Team membership
- `matches`: Match results

## Usage

The Top Players section automatically loads when accessing the admin dashboard at `/admin`. 

### Sorting
Click the sort buttons to reorder players by:
- Balance (default)
- Transactions
- Wins

### Performance
- Default limit: 10 players
- Can be adjusted in the server action call
- Efficient queries with proper indexing

## Styling
- Follows the existing admin portal design system
- Dark theme with orange (#ff5722) accents
- Gradient backgrounds for top 3 ranks
- Responsive grid layout
- Hover effects and transitions

## Future Enhancements
- Real-time updates using Supabase Realtime
- Export leaderboard to CSV
- Time-based filtering (weekly, monthly, all-time)
- Player detail modal on click
- Search and filter functionality
- Pagination for large player counts
