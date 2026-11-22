export interface Settings {
  /** Wie viele Gewohnheiten pro Tag für die Flamme reichen (1 bis totalHabits) */
  requiredHabits: number
  /** Aktuelle Anzahl der Gewohnheiten, also die Obergrenze des Reglers */
  totalHabits: number
}
