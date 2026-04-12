# Top Players Section - Testing Checklist

## ✅ Pre-Deployment Checklist

### Code Files
- [x] Created `/src/lib/admin-player-actions.ts` with server actions
- [x] Created `/src/components/admin/top-players.tsx` component
- [x] Updated `/src/app/admin/page.tsx` to include Top Players
- [x] Added TypeScript interfaces for type safety
- [x] Implemented error handling with fallbacks

### Functionality to Test

#### 1. Data Fetching
- [ ] Verify `getTopPlayers()` returns player data
- [ ] Verify `getPlayerStats()` returns aggregate stats
- [ ] Check that admin users are excluded from rankings
- [ ] Confirm transaction filtering (completed only)
- [ ] Test with empty database (should show empty state)

#### 2. UI Components
- [ ] Stats cards display correctly (4 cards in a row)
- [ ] Leaderboard table renders properly
- [ ] Rank badges show correct icons (Crown, Medal, Award)
- [ ] Player avatars display or show fallback initials
- [ ] Currency formatting works (₹ symbol, commas)
- [ ] Win rate progress bars render correctly
- [ ] Empty state shows when no players exist

#### 3. Sorting Functionality
- [ ] "Balance" button sorts by wallet balance
- [ ] "Transactions" button sorts by transaction count
- [ ] "Wins" button sorts by match wins
- [ ] Active sort button shows orange gradient
- [ ] Inactive buttons show gray background
- [ ] Ranks update after sorting

#### 4. Responsive Design
- [ ] Desktop view (1920px+) - Full table visible
- [ ] Tablet view (768px-1024px) - Horizontal scroll if needed
- [ ] Mobile view (< 768px) - Stats cards stack vertically
- [ ] All text remains readable at different sizes

#### 5. Performance
- [ ] Page loads within 3 seconds
- [ ] No console errors
- [ ] No TypeScript compilation errors
- [ ] Sorting is instant (client-side)
- [ ] Data fetching doesn't block page render

#### 6. Edge Cases
- [ ] Player with no avatar (shows initials)
- [ ] Player with no matches (shows "N/A" for win rate)
- [ ] Player with 0 balance (displays ₹0)
- [ ] Player with no transactions (shows 0)
- [ ] Very long username (truncates or wraps properly)
- [ ] Large numbers format correctly (commas, decimals)

### Database Requirements

Ensure these tables exist and have data:
- [ ] `profiles` table with users
- [ ] `user_wallets` table with balances
- [ ] `wallet_transactions` table with transaction history
- [ ] `team_members` table (optional, for match stats)
- [ ] `matches` table (optional, for match stats)

### RLS Policies

Verify admin can access:
- [ ] All profiles (except other admins)
- [ ] All user_wallets
- [ ] All wallet_transactions
- [ ] All team_members
- [ ] All matches

## 🧪 Manual Testing Steps

### Step 1: Access Admin Dashboard
1. Navigate to `http://localhost:3000/admin`
2. Ensure you're logged in as an admin user
3. Scroll down to find "Top Players Leaderboard"

### Step 2: Verify Stats Cards
1. Check that all 4 stat cards display
2. Verify numbers are accurate
3. Confirm icons are visible

### Step 3: Test Leaderboard
1. Verify table shows players
2. Check that rank badges display correctly
3. Confirm all columns have data
4. Test hover effect on rows

### Step 4: Test Sorting
1. Click "Transactions" button
   - Verify players re-order
   - Check that button highlights
2. Click "Wins" button
   - Verify players re-order
   - Check that button highlights
3. Click "Balance" button
   - Verify players return to balance order
   - Check that button highlights

### Step 5: Test Edge Cases
1. Check player with no avatar
2. Check player with no matches
3. Check player with 0 balance
4. Verify empty state (if no players exist)

## 🐛 Common Issues & Solutions

### Issue: "Could not find a relationship" error
**Solution**: Run `fix_relationship.sql` to ensure proper foreign key constraints

### Issue: No players showing
**Solution**: 
- Check if profiles exist in database
- Verify RLS policies allow admin access
- Check browser console for errors

### Issue: Stats showing 0
**Solution**:
- Verify data exists in respective tables
- Check date filtering for active players
- Ensure transactions have 'completed' status

### Issue: Sorting not working
**Solution**:
- Check browser console for errors
- Verify state updates in React DevTools
- Ensure data structure matches TypeScript interface

### Issue: Page loading slowly
**Solution**:
- Reduce limit in `getTopPlayers()` call
- Add database indexes on frequently queried columns
- Consider caching player data

## 📝 Notes

- Default limit is 10 players (can be increased)
- Active players = transactions in last 7 days
- Only completed transactions are counted
- Match stats require team membership
- Sorting is client-side (instant)
- Data fetching is server-side (on page load)

## ✅ Sign-off

- [ ] All tests passed
- [ ] No console errors
- [ ] Performance is acceptable
- [ ] UI looks professional
- [ ] Ready for production

---

**Tested by**: _______________  
**Date**: _______________  
**Environment**: _______________  
**Notes**: _______________
