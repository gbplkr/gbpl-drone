import { Link } from 'react-router-dom';
import { Building2, Flame, Shield, ArrowRight, Activity, Eye } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#1a1a1a] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1e90ff]/5 via-transparent to-[#ff4757]/5" />
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#1e90ff]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#ff4757]/10 rounded-full blur-3xl" />
      
      {/* Header */}
      <header className="relative z-10 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1e90ff] to-cyan-500 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white text-lg">Safety Intelligence</h1>
              <p className="text-xs text-[#8b95a5]">통합 안전 관제 시스템</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#6bcf7f]/10 border border-[#6bcf7f]/20">
              <Activity className="w-4 h-4 text-[#6bcf7f]" />
              <span className="text-sm text-[#6bcf7f]">시스템 정상</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 px-8 py-16">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-5xl font-bold text-[#e8e8e8] mb-4">
              통합 안전 관제 플랫폼
            </h2>
            <p className="text-xl text-[#8b95a5] mb-2">
              Unified Safety Intelligence Platform
            </p>
            <p className="text-[#8b95a5] max-w-2xl mx-auto mb-12">
              드론 및 CCTV 기반 AI 분석을 통한 건물 외벽 손상 감지와 화재 탐지를 
              하나의 플랫폼에서 통합 관리합니다.
            </p>
          </motion.div>

          {/* Platform Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Exterior Wall Inspection Platform */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Link to="/wall" className="block group">
                <div className="relative bg-[#0f0f0f] rounded-3xl border border-[#2a2a2a] p-8 h-full transition-all duration-300 hover:border-[#1e90ff]/50 hover:shadow-[0_0_40px_rgba(30,144,255,0.15)] card-hover">
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#1e90ff]/10 via-transparent to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative z-10">
                    {/* Icon */}
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#1e90ff] to-cyan-500 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                      <Building2 className="w-10 h-10 text-white" />
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-2xl font-bold text-[#e8e8e8] mb-2">
                      외벽 점검 플랫폼
                    </h3>
                    <p className="text-sm text-[#1e90ff] mb-4">
                      Exterior Wall Inspection Platform
                    </p>
                    
                    {/* Description */}
                    <p className="text-[#8b95a5] text-sm mb-6 leading-relaxed">
                      드론 촬영 영상을 AI로 분석하여 건물 외벽의 균열, 철근 노출, 
                      박리 등 구조적 손상을 자동으로 감지하고 3D 맵핑으로 시각화합니다.
                    </p>
                    
                    {/* Features */}
                    <div className="flex flex-wrap gap-2 mb-6 justify-center">
                      <span className="px-3 py-1 rounded-full bg-[#1e90ff]/10 text-[#1e90ff] text-xs">
                        균열 감지
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#ffa502]/10 text-[#ffa502] text-xs">
                        철근 노출
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#a55eea]/10 text-[#a55eea] text-xs">
                        박리 분석
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#6bcf7f]/10 text-[#6bcf7f] text-xs">
                        3D 맵핑
                      </span>
                    </div>
                    
                    {/* CTA Button */}
                    <div className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1e90ff] text-white font-medium group-hover:bg-[#1e90ff]/90 transition-colors">
                      <span>플랫폼 입장</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Fire Detection Platform */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Link to="/fire" className="block group">
                <div className="relative bg-[#0f0f0f] rounded-3xl border border-[#2a2a2a] p-8 h-full transition-all duration-300 hover:border-[#ff4757]/50 hover:shadow-[0_0_40px_rgba(255,71,87,0.15)] card-hover">
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-[#ff4757]/10 via-transparent to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative z-10">
                    {/* Icon */}
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#ff4757] to-orange-500 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform duration-300">
                      <Flame className="w-10 h-10 text-white" />
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-2xl font-bold text-[#e8e8e8] mb-2">
                      화재 감지 플랫폼
                    </h3>
                    <p className="text-sm text-[#ff4757] mb-4">
                      Fire Detection Platform
                    </p>
                    
                    {/* Description */}
                    <p className="text-[#8b95a5] text-sm mb-6 leading-relaxed">
                      CCTV 및 드론 영상을 실시간 AI 분석하여 화염, 연기, 온도 이상을 
                      즉시 감지하고 FSRI 위험도 기반 알림을 제공합니다.
                    </p>
                    
                    {/* Features */}
                    <div className="flex flex-wrap gap-2 mb-6 justify-center">
                      <span className="px-3 py-1 rounded-full bg-[#ff4757]/10 text-[#ff4757] text-xs">
                        화염 감지
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#8b95a5]/10 text-[#8b95a5] text-xs">
                        연기 분석
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#ffa502]/10 text-[#ffa502] text-xs">
                        실시간 모니터링
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#1e90ff]/10 text-[#1e90ff] text-xs">
                        FSRI 위험도
                      </span>
                    </div>
                    
                    {/* CTA Button */}
                    <div className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#ff4757] text-white font-medium group-hover:bg-[#ff4757]/90 transition-colors">
                      <span>플랫폼 입장</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 px-8 py-12">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6 text-center">
              <div className="text-3xl font-bold text-[#1e90ff] mb-1">24/7</div>
              <div className="text-sm text-[#8b95a5]">실시간 모니터링</div>
            </div>
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6 text-center">
              <div className="text-3xl font-bold text-[#6bcf7f] mb-1">99.2%</div>
              <div className="text-sm text-[#8b95a5]">감지 정확도</div>
            </div>
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6 text-center">
              <div className="text-3xl font-bold text-[#ffa502] mb-1">&lt;3초</div>
              <div className="text-sm text-[#8b95a5]">평균 감지 시간</div>
            </div>
            <div className="bg-[#0f0f0f] rounded-2xl border border-[#2a2a2a] p-6 text-center">
              <div className="text-3xl font-bold text-[#ff4757] mb-1">500+</div>
              <div className="text-sm text-[#8b95a5]">관리 건물 수</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-8 py-6 border-t border-[#2a2a2a]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <p className="text-sm text-[#8b95a5]">
            © 2024 Safety Intelligence Platform. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#8b95a5]" />
            <span className="text-sm text-[#8b95a5]">AI-Powered Safety Monitoring</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
