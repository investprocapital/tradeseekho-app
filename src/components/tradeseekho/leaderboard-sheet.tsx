"use client"

import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Trophy, Flame, Crown, Share2, Bell, ChevronRight } from "lucide-react"
import { useStore } from "@/lib/store"
import { useLeaderboard, type LeaderboardRow } from "./use-data"
import { useState } from "react"

export function LeaderboardSheet() {
  const open = useStore((s) => s.leaderboardOpen)
  const setOpen = useStore((s) => s.setLeaderboardOpen)
  const { data, isLoading } = useLeaderboard()
  const rows = data?.leaderboard ?? []
  const [filter, setFilter] = useState<"today" | "week" | "all">("all")

  // Split: top 3 for podium, rest for list
  const top3 = rows.slice(0, 3)
  const rest = rows.slice(3)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-md bg-background">
        <SheetTitle className="sr-only">Leaderboard</SheetTitle>
        <SheetDescription className="sr-only">Top learners ranked by lessons passed</SheetDescription>

        {/* ─── Header ─── */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">🏆 Leaderboard</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">TradeSeekho PK • Learn & Climb</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground hover:bg-muted">
              <Share2 className="h-4 w-4" />
            </button>
            <button className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/60 text-muted-foreground hover:bg-muted">
              <Bell className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ─── Time filter ─── */}
        <div className="flex gap-2 px-5 pb-4">
          {([
            { id: "today", label: "Today" },
            { id: "week", label: "This Week" },
            { id: "all", label: "All Time" },
          ] as const).map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                filter === f.id
                  ? "bg-brand text-brand-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* ─── Scrollable content ─── */}
        <div className="flex-1 overflow-y-auto overscroll-contain" style={{ minHeight: 0, WebkitOverflowScrolling: "touch" }}>
          <div className="px-4 pb-6">
            {isLoading ? (
              <div className="flex flex-col items-center gap-3 py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
                <p className="text-sm text-muted-foreground">Loading leaderboard…</p>
              </div>
            ) : rows.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <Flame className="h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm font-bold text-muted-foreground">No one has passed a lesson yet.</p>
                <p className="text-xs text-muted-foreground">Be the first! 🚀</p>
              </div>
            ) : (
              <>
                {/* ─── Podium: Top 3 ─── */}
                {top3.length > 0 && (
                  <div className="mb-5 flex items-end justify-center gap-2.5">
                    {/* 2nd place — left */}
                    {top3[1] && <PodiumCard row={top3[1]} place={2} height="h-36" />}
                    {/* 1st place — center (tallest) */}
                    {top3[0] && <PodiumCard row={top3[0]} place={1} height="h-44" />}
                    {/* 3rd place — right */}
                    {top3[2] && <PodiumCard row={top3[2]} place={3} height="h-32" />}
                  </div>
                )}

                {/* ─── List: ranks 4+ ─── */}
                {rest.length > 0 && (
                  <div>
                    <div className="mb-2 flex items-center justify-between px-1">
                      <h2 className="text-sm font-extrabold text-foreground">Top Traders</h2>
                      <span className="text-xs font-bold text-brand">See all ›</span>
                    </div>
                    <div className="space-y-2">
                      {rest.map((r) => <ListRow key={r.userId} row={r} />)}
                    </div>
                  </div>
                )}

                {/* Stats footer */}
                {data && (
                  <p className="mt-4 text-center text-[11px] text-muted-foreground">
                    {data.totalLearners} learners on the leaderboard
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* ─── Podium Card (top 3) ─── */
function PodiumCard({ row, place, height }: { row: LeaderboardRow; place: number; height: string }) {
  const initial = row.name.charAt(0).toUpperCase()
  const config = {
    1: { bg: "bg-gradient-to-b from-amber-400 to-amber-500", badge: "bg-amber-600", crown: <Crown className="h-4 w-4 text-amber-500" />, ring: "ring-amber-400", label: "1st", xpColor: "text-amber-700" },
    2: { bg: "bg-gradient-to-b from-slate-300 to-slate-400", badge: "bg-slate-500", crown: <Crown className="h-3.5 w-3.5 text-slate-400" />, ring: "ring-slate-400", label: "2nd", xpColor: "text-slate-600" },
    3: { bg: "bg-gradient-to-b from-amber-700 to-amber-800", badge: "bg-amber-900", crown: null, ring: "ring-amber-700", label: "3rd", xpColor: "text-amber-800" },
  }[place]!

  const scorePct = row.scoreTotal ? Math.round((row.scoreSum / row.scoreTotal) * 100) : 0

  return (
    <div className={`flex w-[30%] ${height} flex-col items-center justify-end rounded-t-xl ${config.bg} ${row.isMe ? "ring-2 " + config.ring : ""} pb-0 shadow-sm`}>
      {/* Crown */}
      {place <= 2 && (
        <div className="mt-2">{config.crown}</div>
      )}
      {/* Avatar */}
      <Avatar className="mt-1 h-12 w-12 border-2 border-white/80 shadow-sm">
        <AvatarImage src={row.image ?? undefined} alt="" />
        <AvatarFallback className="bg-white text-sm font-bold text-foreground">{initial}</AvatarFallback>
      </Avatar>
      {/* Name */}
      <p className="mt-1 max-w-full truncate px-1 text-[11px] font-bold text-white">{row.name}</p>
      {/* XP */}
      <p className={`text-[10px] font-bold ${config.xpColor}`}>{row.lessonsPassed} lessons · {scorePct}%</p>
      {/* Streak */}
      {row.streak > 0 && (
        <p className="text-[9px] text-white/70">🔥 {row.streak}d streak</p>
      )}
      {/* YOU badge */}
      {row.isMe && (
        <span className="mb-1 mt-0.5 rounded-full bg-white px-2 py-0.5 text-[8px] font-bold text-brand">YOU</span>
      )}
      {/* Footer strip */}
      <div className={`w-full rounded-b-md ${config.badge} py-1 text-center text-[10px] font-bold text-white`}>
        {config.label}
      </div>
    </div>
  )
}

/* ─── List Row (rank 4+) ─── */
function ListRow({ row }: { row: LeaderboardRow }) {
  const initial = row.name.charAt(0).toUpperCase()
  const scorePct = row.scoreTotal ? Math.round((row.scoreSum / row.scoreTotal) * 100) : 0

  return (
    <div className={`flex items-center gap-3 rounded-xl border p-2.5 ${row.isMe ? "border-brand bg-brand text-brand-foreground" : "border-border bg-card"}`}>
      {/* Rank badge */}
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${row.isMe ? "bg-white text-brand" : "bg-muted text-muted-foreground"}`}>
        {row.rank}
      </div>
      {/* Avatar */}
      <Avatar className="h-9 w-9 shrink-0">
        <AvatarImage src={row.image ?? undefined} alt="" />
        <AvatarFallback className={`text-xs font-bold ${row.isMe ? "bg-white text-brand" : "bg-brand text-brand-foreground"}`}>{initial}</AvatarFallback>
      </Avatar>
      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className={`truncate text-sm font-bold ${row.isMe ? "text-brand-foreground" : "text-foreground"}`}>{row.name}</span>
          {row.isMe && <span className="rounded-full bg-white px-1.5 py-0.5 text-[8px] font-bold text-brand">YOU</span>}
        </div>
        <div className={`text-[10px] ${row.isMe ? "text-brand-foreground/80" : "text-muted-foreground"}`}>
          {row.lessonsPassed} lessons · {scorePct}% correct{row.streak > 0 ? ` · 🔥 ${row.streak}d` : ""}
        </div>
      </div>
      {/* Chevron */}
      <ChevronRight className={`h-4 w-4 shrink-0 ${row.isMe ? "text-brand-foreground/60" : "text-muted-foreground/40"}`} />
    </div>
  )
}
