'use client'

import dynamic from 'next/dynamic';

const PhaserGame = dynamic(() => import('@/components/PhaserGame'), { ssr: false });

export default function Home() {
  return (
    <main className="w-screen h-screen m-0 p-0 overflow-hidden bg-transparent">
      <PhaserGame />
    </main>
  );
}
