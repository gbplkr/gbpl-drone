import { Suspense, lazy } from "react";
import { Routes, Route } from "react-router-dom";

// Landing Page
const LandingPage = lazy(() => import("./pages/LandingPage"));

// Wall Inspection Platform Pages
const WallDashboard = lazy(() => import("./pages/wall/WallDashboard"));
const WallAnalyze = lazy(() => import("./pages/wall/WallAnalyze"));
const WallInspectionList = lazy(() => import("./pages/wall/WallInspectionList"));
const WallInspectionDetail = lazy(() => import("./pages/wall/WallInspectionDetail"));
const WallAnalysisDetail = lazy(() => import("./pages/wall/WallAnalysisDetail"));
const WallReport = lazy(() => import("./pages/wall/WallReport"));

// Fire Detection Platform Pages
const FireDashboard = lazy(() => import("./pages/fire/FireDashboard"));
const RealTimeMonitoring = lazy(() => import("./pages/fire/RealTimeMonitoring"));
const FireEventList = lazy(() => import("./pages/fire/FireEventList"));
const FireEventDetail = lazy(() => import("./pages/fire/FireEventDetail"));
const FireReport = lazy(() => import("./pages/fire/FireReport"));

// Notifications Page
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));

function App() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#1e90ff] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#8b95a5] text-sm">Loading...</p>
        </div>
      </div>
    }>
      <Routes>
        {/* Main Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Notifications */}
        <Route path="/notifications" element={<NotificationsPage />} />

        {/* Wall Inspection Platform Routes */}
        <Route path="/wall" element={<WallDashboard />} />
        <Route path="/wall/analyze" element={<WallAnalyze />} />
        <Route path="/wall/inspections" element={<WallInspectionList />} />
        <Route path="/wall/inspection/:id" element={<WallInspectionDetail />} />
        <Route path="/wall/analysis/:shotId" element={<WallAnalysisDetail />} />
        <Route path="/wall/report/:inspectionId/:shotId" element={<WallReport />} />

        {/* Fire Detection Platform Routes */}
        <Route path="/fire" element={<FireDashboard />} />
        <Route path="/fire/monitoring" element={<RealTimeMonitoring />} />
        <Route path="/fire/events" element={<FireEventList />} />
        <Route path="/fire/event/:eventId" element={<FireEventDetail />} />
        <Route path="/fire/report/:eventId" element={<FireReport />} />
      </Routes>
    </Suspense>
  );
}

export default App;
