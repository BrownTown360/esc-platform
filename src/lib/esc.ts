export function escPointsFromRank(rank: number): 1 | 2 | 3 {
  if (rank <= 8) return 3;
  if (rank <= 16) return 2;
  return 1;
}
