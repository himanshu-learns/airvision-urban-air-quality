import { ArrowRight, Compass } from 'lucide-react';
import { IndiaMap3D } from './IndiaMap3D';
import { ModelStatusBadge } from './ModelStatusBadge';

export function HeroSection() {
  return (
    <section
      id="hero"
      className="border-b border-stone-200/80 bg-[#FAF8F5]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Research Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="text-xs font-mono text-stone-500 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>Urban Air Quality Intelligence</span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span>UCI Reference Corpus</span>
              <span aria-hidden="true" className="text-stone-300">·</span>
              <span>C6H6 Calibration</span>
            </div>

            <h1 className="font-display text-4xl sm:text-[2.75rem] lg:text-[3.1rem] font-semibold tracking-tight text-stone-900 leading-[1.12] [text-wrap:balance]">
              Understanding the Air We Breathe
            </h1>

            <p className="text-[15px] sm:text-base text-stone-600 leading-relaxed max-w-lg">
              AIRVISION combines a spatial atmospheric study with an eight-sensor chemical
              inference engine trained on the historical UCI Air Quality dataset to estimate
              Benzene (<span className="font-mono text-stone-800">C6H6</span>) concentrations in{' '}
              <span className="font-mono text-stone-800">µg/m³</span>.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#predict"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <span>Open Prediction Studio</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-stone-700 hover:text-stone-950 border border-stone-300 hover:border-stone-400 bg-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-teal-700" />
                <span>Research Overview</span>
              </a>
            </div>

            {/* Live Shared Health Status + Spatial Clarification */}
            <div className="pt-5 border-t border-stone-200/90 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-stone-500 font-medium">Server Inference Status</span>
                <ModelStatusBadge />
              </div>
              <p className="text-stone-500 leading-relaxed">
                Spatial Note: The 3D India relief serves as an atmospheric visual element and does
                not represent live Indian air-quality monitoring stations.
              </p>
            </div>
          </div>

          {/* Right Interactive 3D India Map Stage */}
          <div className="lg:col-span-7">
            <IndiaMap3D />
          </div>
        </div>
      </div>
    </section>
  );
}
