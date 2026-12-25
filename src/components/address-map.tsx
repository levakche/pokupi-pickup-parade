import { useEffect, useRef, useState } from "react";
import { useCustomerPreferences } from "@/components/customer-preferences";
export type MapPosition = { lat: number; lng: number };
type MapInstance = { getCenter: () => { lat: () => number; lng: () => number } | undefined; panTo: (p: MapPosition) => void; setZoom: (zoom: number) => void; addListener: (name: string, fn: () => void) => { remove: () => void } };
type MapsApi = { Map: new (element: HTMLElement, options: object) => MapInstance };
declare global { interface Window { google?: { maps: MapsApi }; pokupiMapsReady?: () => void; } }
let loading: Promise<MapsApi> | undefined;
function loadMaps() {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  if (loading) return loading;
  loading = new Promise<MapsApi>((resolve, reject) => {
    const key = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"];
    if (!key) { reject(new Error("Map unavailable")); return; }
    window.pokupiMapsReady = () => window.google?.maps ? resolve(window.google.maps) : reject(new Error("Map unavailable"));
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=pokupiMapsReady&channel=${encodeURIComponent(import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"] ?? "")}&language=hr&region=HR`;
    script.async = true; script.onerror = () => reject(new Error("Map unavailable")); document.head.append(script);
  });
  return loading;
}
export function AddressMap({ position, onMove }: { position: MapPosition | null; onMove: (position: MapPosition) => void }) {
  const ref = useRef<HTMLDivElement>(null); const map = useRef<MapInstance | null>(null); const callback = useRef(onMove); callback.current = onMove;
  const latestPosition = useRef(position); latestPosition.current = position;
  const { t } = useCustomerPreferences(); const [error, setError] = useState(false);
  useEffect(() => {
    let active = true; let listener: { remove: () => void } | undefined;
    // Maps does not support the sandbox's localhost. Do not send live validation requests there.
    if (window.location.hostname === "localhost") { setError(true); return; }
    void loadMaps().then((api) => {
      if (!active || !ref.current) return;
      const currentPosition = latestPosition.current;
      const instance = new api.Map(ref.current, { center: currentPosition ?? { lat: 45.815, lng: 15.982 }, zoom: currentPosition ? 17 : 13, clickableIcons: false, gestureHandling: "greedy", disableDefaultUI: true, zoomControl: true });
      map.current = instance;
      listener = instance.addListener("dragend", () => { const c = instance.getCenter(); if (c) callback.current({ lat: c.lat(), lng: c.lng() }); });
    }).catch(() => active && setError(true));
    return () => { active = false; listener?.remove(); map.current = null; };
  }, []);
  useEffect(() => { if (position && map.current) { map.current.panTo(position); map.current.setZoom(17); } }, [position?.lat, position?.lng]);
  return <div className="relative h-full min-h-56 bg-secondary">
    <div ref={ref} className="absolute inset-0" aria-label={t("Karta adrese")} />
    {!error && <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full"><span className="block size-9 rounded-full border-4 border-primary bg-card shadow-lg" /><span className="mx-auto block h-4 w-1 bg-primary" /></div>}
    {error && <p role="status" className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center text-sm text-muted-foreground">{t("Karta nije dostupna u ovom pregledu. Adresu možeš unijeti pretragom.")}</p>}
  </div>;
}
