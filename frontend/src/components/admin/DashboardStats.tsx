import { Users, Quote as QuoteIcon, Flag, ShieldAlert } from "lucide-react";
import StatCard from "./StatCard";

interface DashboardStatsProps {
  total_users: number;
  total_quotes: number;
  total_reports: number;
  pending_reports: number;
}

export default function DashboardStats({
  total_users,
  total_quotes,
  total_reports,
  pending_reports,
}: DashboardStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <StatCard
        icon={Users}
        label="Total Users"
        value={total_users}
        color="blue"
      />
      <StatCard
        icon={QuoteIcon}
        label="Total Quotes"
        value={total_quotes}
        color="indigo"
      />
      <StatCard
        icon={Flag}
        label="Total Reports"
        value={total_reports}
        color="orange"
      />
      <StatCard
        icon={ShieldAlert}
        label="Pending Reports"
        value={pending_reports}
        color="red"
        isAlert
      />
    </div>
  );
}
