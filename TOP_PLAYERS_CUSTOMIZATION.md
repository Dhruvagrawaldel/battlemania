# Top Players Section - Customization Guide

## 🎨 Quick Customization Reference

### Change Number of Players Displayed

**File**: `src/app/admin/page.tsx`

```typescript
// Current (shows 10 players)
const topPlayers = await getTopPlayers(10, 'balance')

// Show 20 players
const topPlayers = await getTopPlayers(20, 'balance')

// Show 50 players
const topPlayers = await getTopPlayers(50, 'balance')
```

### Change Default Sort Order

**File**: `src/app/admin/page.tsx`

```typescript
// Sort by balance (default)
const topPlayers = await getTopPlayers(10, 'balance')

// Sort by transactions
const topPlayers = await getTopPlayers(10, 'transactions')

// Sort by wins
const topPlayers = await getTopPlayers(10, 'wins')
```

### Customize Active Player Timeframe

**File**: `src/lib/admin-player-actions.ts` (Line 146-147)

```typescript
// Current (7 days)
const sevenDaysAgo = new Date()
sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

// Change to 30 days
const thirtyDaysAgo = new Date()
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

// Change to 24 hours
const oneDayAgo = new Date()
oneDayAgo.setDate(oneDayAgo.getDate() - 1)
```

### Customize Colors

**File**: `src/components/admin/top-players.tsx`

#### Stat Card Colors
```typescript
// Line 70-73 (Total Players - Blue)
className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20"

// Change to purple
className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20"
```

#### Rank Badge Colors
```typescript
// Line 54-64 (getRankBadgeColor function)
case 1: return 'from-yellow-500 to-yellow-600'  // Gold
case 2: return 'from-gray-400 to-gray-500'      // Silver
case 3: return 'from-orange-500 to-orange-600'  // Bronze

// Change to custom colors
case 1: return 'from-amber-400 to-amber-500'    // Brighter gold
case 2: return 'from-slate-300 to-slate-400'    // Lighter silver
case 3: return 'from-orange-400 to-orange-500'  // Lighter bronze
```

#### Sort Button Active Color
```typescript
// Line 143-146
className="bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white"

// Change to blue
className="bg-gradient-to-r from-blue-500 to-blue-600 text-white"
```

### Add More Stat Cards

**File**: `src/components/admin/top-players.tsx` (After line 119)

```typescript
<div className="bg-gradient-to-br from-red-500/10 to-red-600/10 border border-red-500/20 rounded-xl p-4">
    <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center">
            <YourIcon className="w-5 h-5 text-red-400" />
        </div>
        <div>
            <p className="text-2xl font-black text-white">{yourStat}</p>
            <p className="text-xs text-gray-400">Your Label</p>
        </div>
    </div>
</div>
```

### Add More Table Columns

**File**: `src/components/admin/top-players.tsx`

#### 1. Add column header (after line 177)
```typescript
<th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">
    New Column
</th>
```

#### 2. Add column data (after line 254)
```typescript
<td className="py-4 px-6">
    <span className="text-sm text-white">{player.newField}</span>
</td>
```

#### 3. Update TypeScript interface
**File**: `src/lib/admin-player-actions.ts` (Line 5-19)
```typescript
export interface TopPlayer {
    // ... existing fields
    newField: string  // Add your new field
}
```

### Customize Empty State

**File**: `src/components/admin/top-players.tsx` (Line 260-265)

```typescript
<div className="p-12 text-center">
    <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
    <p className="text-gray-400 font-bold">Custom Empty Message</p>
    <p className="text-sm text-gray-500 mt-1">Custom description</p>
</div>
```

### Add Filters

**File**: `src/components/admin/top-players.tsx` (After line 26)

```typescript
const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

// Filter players based on criteria
const filteredPlayers = players.filter(player => {
    if (filter === 'active') return player.total_transactions > 0
    if (filter === 'inactive') return player.total_transactions === 0
    return true
})
```

### Change Table Row Hover Effect

**File**: `src/components/admin/top-players.tsx` (Line 188)

```typescript
// Current
className="border-b border-[#2a2a2a]/50 hover:bg-[#2a2a2a]/30 transition-colors"

// Brighter hover
className="border-b border-[#2a2a2a]/50 hover:bg-[#3a3a3a]/50 transition-colors"

// Orange tint hover
className="border-b border-[#2a2a2a]/50 hover:bg-[#ff5722]/10 transition-colors"
```

### Customize Win Rate Progress Bar

**File**: `src/components/admin/top-players.tsx` (Line 245-250)

```typescript
// Current (green)
className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"

// Change to orange
className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full"

// Change to blue
className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full"
```

### Add Player Click Action

**File**: `src/components/admin/top-players.tsx` (Line 188)

```typescript
// Add onClick handler
<tr
    key={player.id}
    onClick={() => handlePlayerClick(player.id)}
    className="border-b border-[#2a2a2a]/50 hover:bg-[#2a2a2a]/30 transition-colors cursor-pointer"
>

// Add handler function (after line 26)
const handlePlayerClick = (playerId: string) => {
    console.log('Player clicked:', playerId)
    // Navigate to player detail page
    // window.location.href = `/admin/players/${playerId}`
}
```

### Change Currency Symbol

**File**: `src/components/admin/top-players.tsx`

Search and replace all instances of `₹` with your preferred symbol:
- `$` for USD
- `€` for EUR
- `£` for GBP

### Add Pagination

**File**: `src/components/admin/top-players.tsx` (After line 26)

```typescript
const [currentPage, setCurrentPage] = useState(1)
const playersPerPage = 10

const paginatedPlayers = players.slice(
    (currentPage - 1) * playersPerPage,
    currentPage * playersPerPage
)

// Use paginatedPlayers instead of players in the table
```

### Export to CSV

**File**: `src/components/admin/top-players.tsx` (Add new function)

```typescript
const exportToCSV = () => {
    const headers = ['Rank', 'Username', 'Balance', 'Transactions', 'Deposits', 'Withdrawals', 'Matches', 'Win Rate']
    const rows = players.map(p => [
        p.rank,
        p.username,
        p.wallet_balance,
        p.total_transactions,
        p.total_deposits,
        p.total_withdrawals,
        `${p.matches_won}/${p.matches_played}`,
        `${p.win_rate.toFixed(0)}%`
    ])
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'top-players.csv'
    a.click()
}

// Add button in header (after line 161)
<button onClick={exportToCSV} className="px-4 py-2 bg-[#2a2a2a] rounded-lg">
    Export CSV
</button>
```

## 🎯 Common Customization Scenarios

### Scenario 1: Show Top 100 Players with Pagination
1. Change limit to 100 in `page.tsx`
2. Add pagination component
3. Update state to track current page

### Scenario 2: Add Real-time Updates
1. Import Supabase Realtime
2. Subscribe to table changes
3. Update state when data changes

### Scenario 3: Add Search Functionality
1. Add search input in header
2. Filter players by username
3. Update displayed results

### Scenario 4: Add Time Range Filter
1. Add dropdown for time ranges
2. Update server action to accept date range
3. Refetch data when range changes

## 📚 Additional Resources

- [Tailwind CSS Docs](https://tailwindcss.com/docs) - For styling
- [Lucide Icons](https://lucide.dev/) - For icons
- [Supabase Docs](https://supabase.com/docs) - For database queries
- [Next.js Docs](https://nextjs.org/docs) - For server actions

## 💡 Tips

1. Always test changes locally before deploying
2. Keep TypeScript interfaces in sync with data structure
3. Use browser DevTools to debug styling issues
4. Check console for error messages
5. Test with different data scenarios (empty, small, large datasets)
