import { useMemo, useState } from "react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { TrendingUp, ChevronDown } from "lucide-react";
import { useBusTrack } from "./context";
const colors = ["var(--success)", "var(--info)", "var(--warning)", "var(--border)"];
const weekday = new Intl.DateTimeFormat("ar-EG", { weekday: "short" });
/** The last seven days from the API's daily report, and the seven before them. */
function weeksFrom(days: { day: string; trips: number; riders: number; requests: number }[]) {
  const sorted = days.slice().sort((a, b) => a.day.localeCompare(b.day));
  const recent = sorted.slice(-7);
  const before = sorted.slice(-14, -7);
  const sum = (list: { trips: number }[]) => list.reduce((total, item) => total + item.trips, 0);
  const recentTotal = sum(recent);
  const beforeTotal = sum(before);
  return {
    data: recent.map((day, index) => ({
      day: weekday.format(new Date(`${day.day}T00:00:00`)),
      trips: day.trips,
      previous: before[index]?.trips ?? 0,
    })),
    recentTotal,
    beforeTotal,
    change:
      beforeTotal > 0 ? Math.round(((recentTotal - beforeTotal) / beforeTotal) * 1000) / 10 : null,
  };
}
export function TripChart() {
  const [period, setPeriod] = useState("week");
  const { report } = useBusTrack();
  const weeks = useMemo(() => weeksFrom(report), [report]);
  const data = weeks.data;
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>نشاط النقل والرحلات</h2>
          <p>نظرة على أداء منظومة النقل خلال الأسبوع</p>
        </div>
        <div className="flex items-center gap-1 text-[10px]">
          <select
            id="trip-period"
            aria-label="فترة إحصائيات الرحلات"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="bg-transparent outline-none"
          >
            <option value="week">هذا الأسبوع</option>
            <option value="month">هذا الشهر</option>
          </select>
          <ChevronDown size={12} />
        </div>
      </div>
      <div className="chart-summary">
        <strong dir="ltr">{weeks.recentTotal.toLocaleString("en-US")}</strong>
        <span>رحلة في آخر ٧ أيام</span>
        {weeks.change !== null && (
          <span className="!text-success flex items-center gap-1 mr-2">
            <TrendingUp size={12} /> {weeks.change}%
          </span>
        )}
      </div>
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="tripFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.17} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 9 }}
              tickCount={4}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                fontSize: 11,
                direction: "rtl",
              }}
            />
            <Area
              name="الأسبوع السابق"
              type="monotone"
              dataKey="previous"
              stroke="var(--info)"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="transparent"
            />
            <Area
              name="الرحلات المكتملة"
              type="monotone"
              dataKey="trips"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#tripFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-legend">
        <span>
          <i className="legend-dot" />
          الرحلات المكتملة
        </span>
        <span>
          <i className="legend-dot secondary" />
          الأسبوع السابق
        </span>
      </div>
    </section>
  );
}
export function UtilizationChart() {
  const { buses } = useBusTrack();
  const data = [
    { name: "في الخدمة", value: buses.filter((bus) => bus.status === "active").length },
    { name: "متاحة", value: buses.filter((bus) => bus.status === "available").length },
    { name: "صيانة", value: buses.filter((bus) => bus.status === "maintenance").length },
    { name: "خارج الخدمة", value: buses.filter((bus) => bus.status === "offline").length },
  ];
  const total = buses.length;
  const ratio = total ? Math.round((data[0]!.value / total) * 100) : 0;
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>كفاءة تشغيل الأسطول</h2>
          <p>توزيع الحافلات حسب الحالة التشغيلية</p>
        </div>
        <span className="badge">{ratio >= 50 ? "أداء جيد" : "يحتاج متابعة"}</span>
      </div>
      <div className="utilization-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={58}
              outerRadius={73}
              paddingAngle={4}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              cornerRadius={4}
            >
              {data.map((d, i) => (
                <Cell key={d.name} fill={colors[i] ?? colors[0]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                fontSize: 11,
                borderRadius: 6,
                direction: "rtl",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="utilization-value">
          <strong>
            {ratio}
            <span className="!inline !text-base">%</span>
          </strong>
          <span>معدل التشغيل</span>
        </div>
      </div>
      <div className="utilization-legend">
        {data.map((d, i) => (
          <div key={d.name}>
            <i className={["", "available", "maintenance", "offline"][i]} />
            {d.name}
            <strong>{d.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardCharts() {
  return (
    <div className="dashboard-lower">
      <TripChart />
      <UtilizationChart />
    </div>
  );
}
export function PassengerChart() {
  const { trips } = useBusTrack();
  const byRoute = new Map<string, { name: string; trips: number; completed: number }>();
  for (const trip of trips) {
    const name = trip.route?.name ?? "بدون خط";
    const entry = byRoute.get(name) ?? { name, trips: 0, completed: 0 };
    entry.trips += 1;
    if (trip.status === "completed") entry.completed += 1;
    byRoute.set(name, entry);
  }
  const data = [...byRoute.values()].slice(0, 6);
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>الرحلات على كل خط</h2>
          <p>عدد الرحلات المفتوحة والمكتملة لكل خط</p>
        </div>
      </div>
      <div className="h-64 p-4" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                fontSize: 12,
                direction: "rtl",
              }}
            />
            <Bar dataKey="trips" name="الرحلات" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            <Bar
              dataKey="completed"
              name="رحلات مكتملة"
              fill="var(--info)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
