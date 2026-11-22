export interface StreakDay {
  /** Datum als "YYYY-MM-DD" */
  date: string
  /** Ob an diesem Tag genug Gewohnheiten für die Flamme erledigt waren */
  flame: boolean
}

export interface Streak {
  currentStreak: number
  longestStreak: number
  flameToday: boolean
  doneToday: number
  totalHabits: number
  /** Wirksame Anzahl für die Flamme, zwischen 1 und totalHabits */
  requiredHabits: number
  /** Die letzten sieben Tage, ältester zuerst, der letzte ist heute */
  week: StreakDay[]
}
