import { useState } from "react";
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
import { weeklyData } from "@/lib/bustrack-data";
const colors = ["var(--success)", "var(--info)", "var(--warning)", "var(--border)"];
export function TripChart() {
  const [period, setPeriod] = useState("week");
  const data =
    period === "week"
      ? weeklyData
      : weeklyData.map((d) => ({
          ...d,
          trips: Math.round(d.trips * 3.8),
          previous: Math.round(d.previous * 3.8),
        }));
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
        <strong dir="ltr">{period === "week" ? "1,435" : "5,453"}</strong>
        <span>رحلة مكتملة</span>
        <span className="!text-success flex items-center gap-1 mr-2">
          <TrendingUp size={12} /> ١٢.٨٪
        </span>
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
  const data = [
    { name: "في الخدمة", value: 36 },
    { name: "متاحة", value: 6 },
    { name: "صيانة", value: 3 },
    { name: "خارج الخدمة", value: 3 },
  ];
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>كفاءة تشغيل الأسطول</h2>
          <p>توزيع الحافلات حسب الحالة التشغيلية</p>
        </div>
        <span className="badge">أداء جيد</span>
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
            75<span className="!inline !text-base">%</span>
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
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>توزيع الركاب حسب الخط</h2>
          <p>الطلاب وأعضاء هيئة التدريس والموظفون</p>
        </div>
      </div>
      <div className="h-64 p-4" dir="ltr">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={[
              { name: "مدينة نصر", students: 2450, staff: 650 },
              { name: "المهندسين", students: 1950, staff: 480 },
              { name: "الهرم", students: 1800, staff: 390 },
              { name: "فيصل", students: 1430, staff: 330 },
            ]}
          >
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
            <Bar dataKey="students" name="الطلاب" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            <Bar
              dataKey="staff"
              name="هيئة التدريس والموظفون"
              fill="var(--info)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
