// components/admin/ReportsList.tsx
import { CheckCircle, Trash2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

interface Report {
  id: number;
  reason: string;
  created_at: string;
  reporter?: { username: string };
  quote?: {
    id: number;
    content: string;
    user?: { name: string };
  };
}

interface ReportsListProps {
  reports?: Report[] | null;
  onResolve: (id: number, action: string) => void;
}

export default function ReportsList({
  reports = [],
  onResolve,
}: ReportsListProps) {
  // Pastikan reports adalah array
  const safeReports = Array.isArray(reports) ? reports : [];

  if (safeReports.length === 0) {
    return (
      <div className="text-center py-12 bg-white/40 dark:bg-[#0a0f1c]/40 rounded-2xl">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
        <p className="text-slate-500">Tidak ada laporan pending. Semua aman!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {safeReports.map((report) => (
        <div
          key={report.id}
          className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-5"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2 py-1 bg-red-500/20 text-red-600 text-xs font-bold rounded uppercase">
                  {report.reason}
                </span>
                <span className="text-xs text-slate-400">
                  Dilaporkan oleh @{report.reporter?.username}{" "}
                  {formatRelativeTime(report.created_at)}
                </span>
              </div>
              <div className="bg-white/30 dark:bg-white/5 p-4 rounded-xl mt-2">
                <p className="font-display text-slate-800 dark:text-white">
                  "{report.quote?.content || "Quote telah dihapus"}"
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Author: {report.quote?.user?.name}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onResolve(report.id, "delete_quote")}
                className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition"
              >
                <Trash2 className="w-4 h-4 inline mr-1" /> Hapus Quote
              </button>
              <button
                onClick={() => onResolve(report.id, "dismiss")}
                className="px-4 py-2 bg-green-500/20 text-green-600 rounded-lg text-sm font-medium hover:bg-green-500/30 transition"
              >
                <CheckCircle className="w-4 h-4 inline mr-1" /> Abaikan
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
