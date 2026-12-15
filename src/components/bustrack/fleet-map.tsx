import { useEffect, useRef, useState } from "react";

// His own bus photograph, bundled with the console, used for every fleet marker.
const busPhoto = `${import.meta.env.BASE_URL}bus_marker.png`;
import L from "leaflet";
import { Plus, Minus, Layers, LocateFixed, Bus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type BusRecord, routes, statusLabels } from "@/lib/bustrack-data";
import busPhoto from "@/assets/Bus.jpg";
const busIcon = `<img src="${busPhoto}" alt="" aria-hidden="true" />`;
const paths: Record<string, L.LatLngExpression[]> = {
  "R-01": [
    [30.011, 31.209],
    [30.018, 31.207],
    [30.023, 31.211],
    [30.026, 31.213],
    [30.028, 31.218],
    [30.034, 31.223],
  ],
  "R-02": [
    [30.011, 31.209],
    [30.018, 31.207],
    [30.024, 31.203],
    [30.031, 31.202],
    [30.036, 31.2],
    [30.043, 31.2],
  ],
  "R-03": [
    [30.011, 31.209],
    [30.014, 31.205],
    [30.017, 31.192],
    [30.021, 31.184],
    [30.022, 31.174],
  ],
};
export default function FleetMap({
  buses,
  onDetails,
}: {
  buses: BusRecord[];
  onDetails: (bus: BusRecord) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const markerLayer = useRef<L.LayerGroup | null>(null);
  const tileLayer = useRef<L.TileLayer | null>(null);
  const [selected, setSelected] = useState("BUS-024");
  const [route, setRoute] = useState("all");
  const [satellite, setSatellite] = useState(false);
  const bus = buses.find((b) => b.id === selected) ?? buses[0];
  useEffect(() => {
    if (!container.current || map.current) return;
    const instance = L.map(container.current, {
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
    }).setView([30.024, 31.207], 13.5);
    map.current = instance;
    tileLayer.current = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(instance);
    markerLayer.current = L.layerGroup().addTo(instance);
    const observer = new ResizeObserver(() => instance.invalidateSize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      instance.stop();
      instance.remove();
      map.current = null;
      markerLayer.current = null;
    };
  }, []);
  useEffect(() => {
    const instance = map.current;
    const group = markerLayer.current;
    if (!instance || !group) return;
    group.clearLayers();
    const css = getComputedStyle(document.documentElement);
    routes
      .filter((r) => route === "all" || r.id === route)
      .forEach((r) => {
        const color = css.getPropertyValue(`--route-${r.color}`).trim();
        const path = paths[r.id];
        if (!path) return;
        L.polyline(path, {
          color,
          weight: 4,
          opacity: 0.8,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(group);
        path.forEach((point, i) =>
          L.circleMarker(point, {
            radius: 4,
            color,
            weight: 2,
            fillColor: css.getPropertyValue("--card").trim(),
            fillOpacity: 1,
          })
            .bindTooltip(`${r.stops[Math.min(i, r.stops.length - 1)] ?? r.name}`, {
              direction: "top",
            })
            .addTo(group),
        );
      });
    buses
      .filter((b) => route === "all" || b.route === route)
      .forEach((b) => {
        const color = routes.find((r) => r.id === b.route)?.color ?? "orange";
        L.marker([b.lat, b.lng], {
          busId: b.id,
          icon: L.divIcon({
            className: `bus-map-marker ${color} ${selected === b.id ? "selected" : ""} ${b.status === "offline" || b.status === "maintenance" ? "inactive" : ""}`,
            html: `<img class="bus-photo" src="${busPhoto}" alt="" /><span class="bus-map-label">${b.id}</span>`,
            iconSize: [34, 34],
            iconAnchor: [17, 17],
          }),
        } as L.MarkerOptions & { busId: string })
          .on("click", () => {
            setSelected(b.id);
            onDetails(b);
          })
          .addTo(group);
      });
  }, [buses, route, selected]);
  useEffect(() => {
    const group = markerLayer.current;
    if (!group) return;
    group.eachLayer((layer) => {
      if (!(layer instanceof L.Marker)) return;
      const marker = layer as L.Marker & { options: L.MarkerOptions & { busId?: string } };
      const busId = marker.options.busId;
      if (!busId) return;
      const busRecord = buses.find((item) => item.id === busId);
      if (!busRecord) return;
      const color = routes.find((r) => r.id === busRecord.route)?.color ?? "orange";
      marker.setIcon(
        L.divIcon({
          className: `bus-map-marker ${color} ${selected === busId ? "selected" : ""} ${busRecord.status === "offline" || busRecord.status === "maintenance" ? "inactive" : ""}`,
          html: `<img class="bus-photo" src="${busPhoto}" alt="" /><span class="bus-map-label">${busId}</span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        }),
      );
    });
  }, [buses, selected]);
  function changeLayer() {
    const next = !satellite;
    setSatellite(next);
    tileLayer.current?.setUrl(
      next
        ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        : "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    );
  }
  return (
    <div className="map-wrap">
      <div ref={container} className="fleet-map" aria-label="خريطة مواقع الحافلات وخطوط النقل" />
      <select
        id="map-route-filter"
        className="map-route-filter"
        value={route}
        onChange={(e) => setRoute(e.target.value)}
        aria-label="تصفية خطوط الخريطة"
      >
        <option value="all">جميع الخطوط · ١٤ خطًا</option>
        {routes.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
      <div className="map-controls">
        <Button
          variant="ghost"
          size="icon"
          title="تكبير الخريطة"
          aria-label="تكبير الخريطة"
          onClick={() => map.current?.zoomIn()}
        >
          <Plus />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="تصغير الخريطة"
          aria-label="تصغير الخريطة"
          onClick={() => map.current?.zoomOut()}
        >
          <Minus />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="تغيير طبقة الخريطة"
          aria-label="تغيير طبقة الخريطة"
          onClick={changeLayer}
        >
          <Layers />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="مركز الأسطول"
          aria-label="مركز الأسطول"
          onClick={() => map.current?.flyTo([30.024, 31.207], 13.5)}
        >
          <LocateFixed />
        </Button>
      </div>
      {bus && (
        <div className="map-vehicle">
          <div className="map-vehicle-top">
            <div className="vehicle-symbol">
              <Bus size={19} />
            </div>
            <div>
              <h3 dir="ltr">{bus.id}</h3>
              <p>{bus.plate}</p>
            </div>
            <span className={`badge ${bus.status} mr-auto`}>
              <i />
              {statusLabels[bus.status]}
            </span>
          </div>
          <div className="map-vehicle-details">
            <div>
              <span>السائق</span>
              {bus.driver}
            </div>
            <div>
              <span>الخط الحالي</span>
              {routes.find((r) => r.id === bus.route)?.to}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <p>آخر تحديث: منذ ٥ ثوانٍ</p>
            <Button
              variant="link"
              size="sm"
              className="h-6 p-0 text-[10px]"
              onClick={() => onDetails(bus)}
            >
              التفاصيل
              <ArrowLeft size={12} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
