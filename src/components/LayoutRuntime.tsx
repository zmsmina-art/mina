'use client';

import dynamic from 'next/dynamic';
import GSAPProvider from '@/components/motion/GSAPProvider';

const MotionRuntime = dynamic(() => import('@/components/MotionRuntime'), { ssr: false });

const MicroInteractions = dynamic(() => import('@/components/motion/MicroInteractions'), { ssr: false });

const PageVeil = dynamic(() => import('@/components/navigation/PageVeil'), { ssr: false });

export default function LayoutRuntime() {
  return (
    <GSAPProvider>
      <MotionRuntime />
      <MicroInteractions />
      <PageVeil />
    </GSAPProvider>
  );
}
