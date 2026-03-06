import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Globe, Lock, Info } from 'lucide-react';

export default function AppInfoPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Info className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Información</h1>
          </div>
        </div>
      </div>

      <div className="container py-6 space-y-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Señalización Descentralizada
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground leading-relaxed">
              LuxMeet utiliza canisters de Internet Computer (ICP) para coordinar las videollamadas de forma descentralizada, sin servidores centrales que puedan censurar o manipular tus comunicaciones.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                <Globe className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Resiliencia</p>
                  <p className="text-sm text-muted-foreground">Sin puntos únicos de fallo</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                <Lock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Privacidad</p>
                  <p className="text-sm text-muted-foreground">Conexiones directas entre usuarios</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary">
                <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Soberanía</p>
                  <p className="text-sm text-muted-foreground">Tú controlas tus datos</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle>Cómo Funciona</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <div>
                  <p className="font-medium">Encuentro en ICP</p>
                  <p className="text-sm text-muted-foreground">Los usuarios se encuentran en una sala virtual</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <div>
                  <p className="font-medium">Conexión Directa</p>
                  <p className="text-sm text-muted-foreground">WebRTC establece conexión peer-to-peer</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <div>
                  <p className="font-medium">Videollamada Privada</p>
                  <p className="text-sm text-muted-foreground">Tu video fluye directamente sin intermediarios</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
