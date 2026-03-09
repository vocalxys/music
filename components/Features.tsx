'use client';

import { motion } from 'motion/react';
import { Music, Shield, Zap, LayoutDashboard, Settings, Headphones } from 'lucide-react';

const features = [
  {
    name: '다양한 플랫폼 지원',
    description: '유튜브, 사운드클라우드, 스포티파이 등 다양한 음악 플랫폼을 지원하여 원하는 노래를 재생하세요.',
    icon: Music,
  },
  {
    name: '고급 웹패널 & 대시보드',
    description: '그라데이션과 유리 질감의 IOS, 맥북 스타일 디자인으로 제작된 고퀄리티 대시보드를 제공합니다.',
    icon: LayoutDashboard,
  },
  {
    name: '빠른 처리 속도',
    description: '최적화된 시스템으로 딜레이 없는 빠른 음악 재생과 명령어 처리를 경험하세요.',
    icon: Zap,
  },
  {
    name: '라이센스 시스템',
    description: '서버마다 독립적인 데이터를 관리하며, 라이센스 기반으로 프리미엄 기능을 안전하게 제공합니다.',
    icon: Shield,
  },
  {
    name: '최신 Components V2',
    description: '버튼, 드롭다운, 모달 등 디스코드의 최신 UI 컴포넌트를 활용한 직관적인 조작이 가능합니다.',
    icon: Settings,
  },
  {
    name: '스마트한 한국어 명령어',
    description: '/라이센스 생성, /라이센스 삭제 처럼 연관된 명령어들을 그룹화하여 띄어쓰기로 쉽게 선택하고 사용할 수 있습니다.',
    icon: Headphones,
  },
];

export default function Features() {
  return (
    <div id="features" className="py-24 sm:py-32 relative">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-purple-400">프리미엄 기능</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            모든 것을 갖춘 완벽한 음악 봇
          </p>
          <p className="mt-6 text-lg leading-8 text-gray-300">
            Reborn Music은 서버 관리자와 유저 모두를 만족시키는 최고 수준의 기능과 디자인을 자랑합니다.
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-2 lg:gap-y-16">
            {features.map((feature, index) => (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative glass-panel p-6 rounded-2xl hover:bg-white/5 transition-colors flex gap-4"
              >
                <div className="flex-shrink-0 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg">
                  <feature.icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <div>
                  <dt className="text-lg font-bold leading-7 text-white">
                    {feature.name}
                  </dt>
                  <dd className="mt-2 text-base leading-7 text-gray-400">{feature.description}</dd>
                </div>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
