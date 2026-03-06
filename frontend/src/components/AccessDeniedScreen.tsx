import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Loader2, Video, MessageCircle, Shield } from 'lucide-react';

export default function AccessDeniedScreen() {
  const { login, loginStatus } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-4">
      {/* Background with infinity symbol */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-infinity-purple/5">
        <div className="absolute inset-0 flex items-center justify-center opacity-5">
          <svg className="w-[800px] h-[800px]" viewBox="0 0 200 200" fill="none">
            <path 
              d="M100 100c-20-26.7-40-40-60-40a40 40 0 1 0 0 80c20 0 40-13.3 60-40Zm0 0c20 26.7 40 40 60 40a40 40 0 0 0 0-80c-20 0-40 13.3-60 40Z" 
              stroke="url(#infinity-gradient)" 
              strokeWidth="8" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="infinity-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="oklch(0.55 0.20 300)" />
                <stop offset="50%" stopColor="oklch(0.60 0.18 220)" />
                <stop offset="100%" stopColor="oklch(0.65 0.20 45)" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div className="max-w-lg w-full space-y-10 text-center animate-fade-in relative z-10">
        <div className="space-y-6">
          <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-infinity-purple/10 via-infinity-blue/10 to-infinity-orange/10 mb-4 relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-infinity-purple via-infinity-blue to-infinity-orange opacity-20 blur-2xl animate-pulse" />
            <div className="relative w-24 h-24 rounded-full border-4 border-transparent bg-gradient-to-br from-infinity-purple via-infinity-blue to-infinity-orange p-[2px]">
              <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                <svg className="h-12 w-12" viewBox="0 0 24 24" fill="none" stroke="url(#logo-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z" />
                  <defs>
                    <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="oklch(0.55 0.20 300)" />
                      <stop offset="50%" stopColor="oklch(0.60 0.18 220)" />
                      <stop offset="100%" stopColor="oklch(0.65 0.20 45)" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-infinity-purple via-infinity-blue to-infinity-orange bg-clip-text text-transparent">
              LuxMeet
            </h1>
            <p className="text-xl text-muted-foreground">
              Conecta, chatea y videollama de forma segura
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 text-left">
            <div className="flex items-start gap-4 p-5 rounded-xl bg-card/50 backdrop-blur border border-border/50 hover:border-infinity-blue/30 transition-all group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-infinity-purple/10 via-infinity-blue/10 to-infinity-orange/10 flex items-center justify-center shrink-0 group-hover:shadow-infinity transition-all">
                <Video className="h-5 w-5 text-infinity-blue" />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Videollamadas HD</p>
                <p className="text-sm text-muted-foreground">Conexiones de alta calidad con tecnología WebRTC</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-5 rounded-xl bg-card/50 backdrop-blur border border-border/50 hover:border-infinity-blue/30 transition-all group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-infinity-purple/10 via-infinity-blue/10 to-infinity-orange/10 flex items-center justify-center shrink-0 group-hover:shadow-infinity transition-all">
                <MessageCircle className="h-5 w-5 text-infinity-blue" />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Chat en Tiempo Real</p>
                <p className="text-sm text-muted-foreground">Mensajería instantánea con tus contactos</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-5 rounded-xl bg-card/50 backdrop-blur border border-border/50 hover:border-infinity-blue/30 transition-all group">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-infinity-purple/10 via-infinity-blue/10 to-infinity-orange/10 flex items-center justify-center shrink-0 group-hover:shadow-infinity transition-all">
                <Shield className="h-5 w-5 text-infinity-blue" />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">Seguridad Total</p>
                <p className="text-sm text-muted-foreground">Descentralizado en Internet Computer</p>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button
              onClick={login}
              disabled={isLoggingIn}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-infinity-purple via-infinity-blue to-infinity-orange hover:opacity-90 transition-opacity shadow-infinity"
              size="lg"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z" />
                  </svg>
                  Iniciar Sesión
                </>
              )}
            </Button>
            <p className="text-sm text-muted-foreground mt-4">
              Acceso rápido y seguro con identidad descentralizada
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
