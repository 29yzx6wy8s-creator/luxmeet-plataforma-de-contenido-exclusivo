import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-border/50 glass-effect mt-auto">
      <div className="container py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>© 2025. Construido con</span>
            <Heart className="h-4 w-4 text-accent fill-accent animate-pulse" />
            <span>usando</span>
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:text-accent transition-colors"
            >
              caffeine.ai
            </a>
          </div>
          <div className="flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors font-medium">
              Términos
            </a>
            <a href="#" className="hover:text-foreground transition-colors font-medium">
              Privacidad
            </a>
            <a href="#" className="hover:text-foreground transition-colors font-medium">
              Soporte
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
