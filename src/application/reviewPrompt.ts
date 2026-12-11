export function reachesReviewMilestone(claim: {
  readonly before: number;
  readonly after: number;
  readonly milestones: readonly number[];
}): boolean {
  return claim.milestones.some((milestone) => claim.before < milestone && milestone <= claim.after);
}
