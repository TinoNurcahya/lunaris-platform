import { Flag } from "lucide-react";

interface RecentReportsProps {
  reports: any[];
  onViewAll: () => void;
}

export default function RecentReports({
  reports,
  onViewAll,
}: RecentReportsProps) {
  return (
    <div className="bg-white/40 dark:bg-[#0a0f1c]/40 backdrop-blur-xl rounded-2xl border border-white/50 dark:border-white/10 p-6">
      <h2 className="text-lg font-display font-semibold mb-4 flex items-center gap-2">
        <Flag className="w-5 h-5 text-orange-500" />
        Laporan Terbaru
      </h2>
      {reports.length > 0 ? (
        <div className="space-y-3">
          {reports.slice(0, 5).map((report) => (
            <div
              key={report.id}
              className="p-3 bg-white/30 dark:bg-white/5 rounded-xl"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-orange-500 uppercase">
                    {report.reason}
                  </span>
                  <p className="text-sm mt-1 line-clamp-1">
                    {report.quote?.content}
                  </p>
                </div>
                <button
                  onClick={onViewAll}
                  className="text-xs text-indigo-500 hover:underline"
                >
                  Lihat
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-slate-500 py-8">
          Tidak ada laporan pending
        </p>
      )}
    </div>
  );
}
