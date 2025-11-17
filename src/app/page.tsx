import { Header } from '@/components/layout/header';
import { VeritasAIClient } from '@/components/veritas-ai-client';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <VeritasAIClient />
      </main>
    </div>
  );
}
