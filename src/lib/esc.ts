export function escPointsFromRank(rank: number): 1 | 2 | 3 {
  if (rank <= 9) return 3;
  if (rank <= 18) return 2;
  return 1;
}
