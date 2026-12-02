import { useCallback, useMemo } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { placeArtifact, returnArtifact } from "../services/api/placements.js";
import { checkPlacement } from "../services/placementRules.js";
import { useExhibitions } from "./useData.js";
import { useMutation } from "./useMutation.js";

/**
 * The business-logic hook behind "place this artifact into an exhibition".
 *
 * It loads the exhibitions, works out for each one whether the artifact may go there
 * (and if not, why), and exposes the two actions. The pages only render what it returns.
 *
 * @param {import("../services/api/artifacts.js").Artifact|undefined} artifact
 */
export function usePlacement(artifact) {
  const { user } = useAuth();
  const { notify } = useToast();
  const exhibitions = useExhibitions();
  const placing = useMutation(placeArtifact);
  const returning = useMutation(returnArtifact);
  // run() keeps its identity between renders, so the callbacks below stay stable too.
  const runPlace = placing.run;
  const runReturn = returning.run;

  // Recalculated only when the artifact or the exhibitions change.
  const options = useMemo(() => {
    if (!artifact || !exhibitions.data) return [];
    return exhibitions.data.items
      .filter((exhibition) => exhibition.status !== "closed")
      .map((exhibition) => {
        const problems = checkPlacement(artifact, exhibition, exhibition.usage);
        return { exhibition, problems, allowed: problems.length === 0 };
      });
  }, [artifact, exhibitions.data]);

  const actor = useMemo(() => (user ? { uid: user.uid, email: user.email } : null), [user]);

  const place = useCallback(
    async (exhibitionId, note) => {
      if (!artifact || !actor) return false;
      const result = await runPlace({ artifactId: artifact.id, exhibitionId, note }, actor);
      if (!result) return false;
      const { exhibition } = result;
      notify(
        `${artifact.title} now stands in “${exhibition.title}” (${exhibition.usage.placed} of ${exhibition.capacity} cases used).`,
      );
      return true;
    },
    [artifact, actor, runPlace, notify],
  );

  const giveBack = useCallback(
    async (placementId, title) => {
      if (!actor) return false;
      const result = await runReturn(placementId, actor);
      if (!result) return false;
      notify(`${title || result.artifactTitle} went back to the depot.`);
      return true;
    },
    [actor, runReturn, notify],
  );

  return {
    options,
    loadingOptions: exhibitions.loading,
    optionsError: exhibitions.error,
    canAct: Boolean(actor),
    place,
    placing: placing.pending,
    placeError: placing.error,
    clearPlaceError: placing.reset,
    giveBack,
    returning: returning.pending,
    returnError: returning.error,
  };
}
