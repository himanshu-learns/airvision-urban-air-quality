export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#F4F0E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-600">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-stone-900 tracking-tight">
            AIRVISION — Urban Air Quality Intelligence
          </p>
          <p className="text-stone-500">
            UCI Air Quality Historical Corpus · 300-Tree Random Forest C6H6 Calibration Workbench
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-5">
          <a href="#hero" className="hover:text-teal-700 transition-colors">
            Overview
          </a>
          <a href="#dashboard" className="hover:text-teal-700 transition-colors">
            Research Summary
          </a>
          <a href="#predict" className="hover:text-teal-700 transition-colors">
            Predict C6H6
          </a>
          <a href="#analytics" className="hover:text-teal-700 transition-colors">
            Analytics
          </a>
          <a href="#models" className="hover:text-teal-700 transition-colors">
            Models
          </a>
          <a href="#dataset" className="hover:text-teal-700 transition-colors">
            Dataset
          </a>
        </nav>
      </div>
    </footer>
  );
}
