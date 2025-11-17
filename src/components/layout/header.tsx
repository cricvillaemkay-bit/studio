import { Logo } from '@/components/logo';

export function Header() {
  return (
    <header className="p-4 border-b border-border/40 bg-card/50 backdrop-blur-lg sticky top-0 z-50">
      <div className="container mx-auto flex items-center gap-4">
        <Logo />
        <h1 className="text-xl font-semibold text-foreground">Veritas AI</h1>
      </div>
    </header>
  );
}
