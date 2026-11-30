import { AnalyticsSection } from './components/AnalyticsSection';
import { DashboardSection } from './components/DashboardSection';
import { DatasetResearchSection } from './components/DatasetResearchSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { ModelComparisonSection } from './components/ModelComparisonSection';
import { Navbar } from './components/Navbar';
import { PredictionSection } from './components/PredictionSection';
import { ModelHealthProvider } from './context/ModelHealthContext';

export default function App() {
  return (
    <ModelHealthProvider>
      <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <DashboardSection />
          <PredictionSection />
          <AnalyticsSection />
          <ModelComparisonSection />
          <DatasetResearchSection />
        </main>
        <Footer />
      </div>
    </ModelHealthProvider>
  );
}
