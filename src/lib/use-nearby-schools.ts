import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listBranchesForNearby, type NearbyBranch } from "@/lib/schools.functions";
import { LOCALITY_COORDS, haversineKm } from "@/lib/locality-coords";

export type NearbyResult = NearbyBranch & { distance_km: number };
export type SortKey = "distance" | "rating" | "price_low" | "price_high";

const KEY = "gts:last-location";

export function useNearbySchools() {
  const fetchBranches = useServerFn(listBranchesForNearby);
  const { data: branches, isLoading } = useQuery({
    queryKey: ["nearby-branches"],
    queryFn: () => fetchBranches(),
  });

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<"idle" | "locating" | "ready" | "denied">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(KEY);
    if (saved) {
      try {
        setCoords(JSON.parse(saved));
        setStatus("ready");
      } catch {
        /* ignore */
      }
    }
  }, []);

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("denied");
      setError("Location is not supported on this device.");
      return;
    }
    setStatus("locating");
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(next);
        setStatus("ready");
        window.localStorage.setItem(KEY, JSON.stringify(next));
      },
      (err) => {
        setStatus("denied");
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location access was blocked. Enable it in your browser to see schools near you."
            : "We couldn't get your location. Please try again.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
    );
  }, []);

  const results = useMemo<NearbyResult[]>(() => {
    if (!coords || !branches) return [];
    return branches
      .map((b) => {
        const c = LOCALITY_COORDS[b.branch_location];
        if (!c) return null;
        return { ...b, distance_km: haversineKm(coords, c) };
      })
      .filter((b): b is NearbyResult => b !== null)
      .sort((a, b) => a.distance_km - b.distance_km);
  }, [coords, branches]);

  return { results, coords, status, error, locate, isLoading };
}

export function sortResults(list: NearbyResult[], key: SortKey) {
  const copy = [...list];
  switch (key) {
    case "rating":
      return copy.sort((a, b) => b.rating - a.rating || a.distance_km - b.distance_km);
    case "price_low":
      return copy.sort((a, b) => a.total_fee - b.total_fee || a.distance_km - b.distance_km);
    case "price_high":
      return copy.sort((a, b) => b.total_fee - a.total_fee || a.distance_km - b.distance_km);
    default:
      return copy.sort((a, b) => a.distance_km - b.distance_km);
  }
}
