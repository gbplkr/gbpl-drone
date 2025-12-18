import { useState } from 'react';
import { Camera, Wifi, WifiOff, AlertTriangle, Grid3X3, LayoutGrid, Maximize2, MapPin, Activity } from 'lucide-react';
import FireLayout from '@/components/layout/FireLayout';
import { Button } from '@/components/ui/button';
import { cameras, fireEvents } from '@/data/fireData';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

type GridSize = 4 | 9 | 16;

export default function RealTimeMonitoring() {
  const [gridSize, setGridSize] = useState<GridSize>(4);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  
  const onlineCameras = cameras.filter(c => c.status === 'online');
  const displayCameras = onlineCameras.slice(0, gridSize);

  const getGridCols = () => {
    switch (gridSize) {
      case 4: return 'grid-cols-2';
      case 9: return 'grid-cols-3';
      case 16: return 'grid-cols-4';
    }
  };

  // Simulate some cameras having active events
  const camerasWithEvents = new Set(['cam-1', 'cam-3', 'cam-5']);

  return (
    <FireLayout title="실시간 모니터링" subtitle="CCTV 실시간 감시">
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-[#0f0f0f] rounded-xl border border-[#2a2a2a]">
              <Activity className="w-4 h-4 text-[#6bcf7f]" />
              <span className="text-sm text-[#e8e8e8]">
                <span className="text-[#6bcf7f] font-bold">{onlineCameras.length}</span> 카메라 온라인
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-[#0f0f0f] rounded-xl border border-[#2a2a2a]">
              <AlertTriangle className="w-4 h-4 text-[#ff4757]" />
              <span className="text-sm text-[#e8e8e8]">
                <span className="text-[#ff4757] font-bold">{camerasWithEvents.size}</span> 이벤트 감지
              </span>
            </div>
          </div>

          {/* Grid Size Toggle */}
          <div className="flex items-center gap-2 p-1 bg-[#0f0f0f] rounded-xl border border-[#2a2a2a]">
            <button
              onClick={() => setGridSize(4)}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                gridSize === 4 ? "bg-[#ff4757] text-white" : "text-[#8b95a5] hover:text-white"
              )}
            >
              2×2
            </button>
            <button
              onClick={() => setGridSize(9)}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                gridSize === 9 ? "bg-[#ff4757] text-white" : "text-[#8b95a5] hover:text-white"
              )}
            >
              3×3
            </button>
            <button
              onClick={() => setGridSize(16)}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                gridSize === 16 ? "bg-[#ff4757] text-white" : "text-[#8b95a5] hover:text-white"
              )}
            >
              4×4
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Camera Grid */}
          <div className="lg:col-span-3">
            <div className={cn("grid gap-4", getGridCols())}>
              {displayCameras.map((camera, index) => {
                const hasEvent = camerasWithEvents.has(camera.id);
                return (
                  <motion.div
                    key={camera.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={cn(
                      "relative bg-[#0f0f0f] rounded-2xl border overflow-hidden group cursor-pointer",
                      hasEvent 
                        ? "border-[#ff4757] animate-pulse" 
                        : "border-[#2a2a2a] hover:border-[#3a3a3a]"
                    )}
                    onClick={() => setSelectedCamera(camera.id)}
                  >
                    {/* Video Feed Placeholder */}
                    <div className="aspect-video bg-gradient-to-br from-[#1a1a1a] to-[#0f0f0f] relative">
                      <img 
                        src={camera.id === 'cam-1' ? 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=600&q=80' :
                             camera.id === 'cam-2' ? 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80' :
                             camera.id === 'cam-3' ? 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=600&q=80' :
                             camera.id === 'cam-4' ? 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=600&q=80' :
                             'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&q=80'}
                        alt={camera.name}
                        className="w-full h-full object-cover opacity-60"
                      />
                      
                      {/* Overlay Info */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      
                      {/* Camera Name */}
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="px-2 py-1 bg-black/60 rounded-md text-xs font-mono text-white">
                          {camera.name}
                        </span>
                        <span className={cn(
                          "w-2 h-2 rounded-full",
                          camera.status === 'online' ? "bg-[#6bcf7f]" : "bg-[#ff4757]"
                        )} />
                      </div>

                      {/* Event Alert */}
                      {hasEvent && (
                        <div className="absolute top-3 right-3 flex items-center gap-2 px-2 py-1 bg-[#ff4757] rounded-md animate-pulse">
                          <AlertTriangle className="w-3 h-3 text-white" />
                          <span className="text-xs font-bold text-white">이벤트 감지</span>
                        </div>
                      )}

                      {/* FSRI Risk */}
                      {hasEvent && (
                        <div className="absolute top-12 right-3 px-2 py-1 bg-black/60 rounded-md">
                          <span className="text-xs text-[#ff4757] font-mono">FSRI: 78%</span>
                        </div>
                      )}

                      {/* Bounding Box Simulation */}
                      {hasEvent && (
                        <div className="absolute top-1/3 left-1/4 w-24 h-16 border-2 border-[#ff4757] rounded-md animate-pulse">
                          <span className="absolute -top-5 left-0 text-[10px] text-[#ff4757] font-mono bg-black/60 px-1 rounded">
                            화염 92%
                          </span>
                        </div>
                      )}

                      {/* Bottom Info */}
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-white/80">{camera.location}</p>
                          <p className="text-[10px] text-white/50 font-mono">{camera.resolution} • {camera.fps}fps</p>
                        </div>
                        <button className="p-2 bg-black/40 rounded-lg hover:bg-black/60 transition-colors opacity-0 group-hover:opacity-100">
                          <Maximize2 className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Camera List */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] overflow-hidden"
            >
              <div className="p-4 border-b border-[#2a2a2a]">
                <h3 className="text-sm font-bold text-[#e8e8e8]">카메라 목록</h3>
                <p className="text-xs text-[#8b95a5]">Camera List</p>
              </div>
              <div className="max-h-64 overflow-y-auto scrollbar-thin">
                {cameras.slice(0, 5).map((camera) => (
                  <div 
                    key={camera.id}
                    className={cn(
                      "flex items-center justify-between p-3 border-b border-[#1f1f1f] hover:bg-[#1a1a1a] cursor-pointer transition-colors",
                      selectedCamera === camera.id && "bg-[#1a1a1a]"
                    )}
                    onClick={() => setSelectedCamera(camera.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center",
                        camera.status === 'online' ? "bg-[#6bcf7f]/10" : "bg-[#ff4757]/10"
                      )}>
                        {camera.status === 'online' ? (
                          <Wifi className="w-4 h-4 text-[#6bcf7f]" />
                        ) : (
                          <WifiOff className="w-4 h-4 text-[#ff4757]" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#e8e8e8]">{camera.name}</p>
                        <p className="text-[10px] text-[#8b95a5]">{camera.location}</p>
                      </div>
                    </div>
                    <span className={cn(
                      "text-xs font-medium",
                      camera.todayEvents > 0 ? "text-[#ff4757]" : "text-[#8b95a5]"
                    )}>
                      {camera.todayEvents}건
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Camera Health */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-4"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-1">장비 상태</h3>
              <p className="text-xs text-[#8b95a5] mb-4">Camera Health</p>
              
              {selectedCamera ? (
                <div className="space-y-3">
                  {(() => {
                    const cam = cameras.find(c => c.id === selectedCamera);
                    if (!cam) return null;
                    return (
                      <>
                        <div className="flex justify-between">
                          <span className="text-xs text-[#8b95a5]">FPS</span>
                          <span className="text-xs font-mono text-[#e8e8e8]">{cam.fps}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-[#8b95a5]">Bitrate</span>
                          <span className="text-xs font-mono text-[#e8e8e8]">{cam.bitrate} kbps</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-[#8b95a5]">Resolution</span>
                          <span className="text-xs font-mono text-[#e8e8e8]">{cam.resolution}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-xs text-[#8b95a5]">Signal</span>
                          <span className={cn(
                            "text-xs font-medium",
                            cam.signalQuality === 'Good' ? "text-[#6bcf7f]" :
                            cam.signalQuality === 'Fair' ? "text-[#ffa502]" : "text-[#ff4757]"
                          )}>
                            {cam.signalQuality}
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              ) : (
                <p className="text-xs text-[#8b95a5] text-center py-4">카메라를 선택하세요</p>
              )}
            </motion.div>

            {/* Real-Time Alerts */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-4"
            >
              <h3 className="text-sm font-bold text-[#e8e8e8] mb-1">실시간 알림</h3>
              <p className="text-xs text-[#8b95a5] mb-4">Real-Time Alerts</p>
              
              <div className="space-y-2">
                {fireEvents.slice(0, 3).map((event) => (
                  <Link 
                    key={event.id}
                    to={`/fire/event/${event.id}`}
                    className="block p-3 bg-[#1a1a1a] rounded-xl hover:bg-[#252525] transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className={cn(
                        "w-3 h-3",
                        event.severity === '심각' ? "text-[#ff4757]" :
                        event.severity === '중간' ? "text-[#ffa502]" : "text-[#ffd93d]"
                      )} />
                      <span className="text-xs font-medium text-[#e8e8e8]">{event.eventType}</span>
                    </div>
                    <p className="text-[10px] text-[#8b95a5]">{event.location}</p>
                    <p className="text-[10px] text-[#8b95a5] font-mono">
                      {new Date(event.detectionTime).toLocaleTimeString('ko-KR')}
                    </p>
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </FireLayout>
  );
}
