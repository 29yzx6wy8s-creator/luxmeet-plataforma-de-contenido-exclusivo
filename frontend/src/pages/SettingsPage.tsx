import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChevronRight, User, Info, LogOut, Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
  const { identity, clear } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <SettingsIcon className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Ajustes</h1>
          </div>
        </div>
      </div>

      <div className="container py-4">
        {userProfile && (
          <div className="bg-card rounded-lg p-4 mb-4 border border-border">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-2 border-primary/30">
                <AvatarImage src={userProfile.profilePicture} alt={userProfile.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                  {userProfile.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold text-lg">{userProfile.name}</p>
                <p className="text-sm text-muted-foreground">Creador Premium</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <button
            onClick={() => navigate({ to: '/perfil' })}
            className="w-full flex items-center justify-between p-4 bg-card rounded-lg border border-border hover:bg-secondary transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">Mi Perfil</p>
                <p className="text-sm text-muted-foreground">Ver y editar perfil</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>

          <button
            onClick={() => navigate({ to: '/info' })}
            className="w-full flex items-center justify-between p-4 bg-card rounded-lg border border-border hover:bg-secondary transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Info className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="font-medium">Información de la App</p>
                <p className="text-sm text-muted-foreground">Tecnología y privacidad</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between p-4 bg-card rounded-lg border border-border hover:bg-destructive/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <LogOut className="h-5 w-5 text-destructive" />
              </div>
              <div className="text-left">
                <p className="font-medium text-destructive">Cerrar Sesión</p>
                <p className="text-sm text-muted-foreground">Salir de tu cuenta</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>© 2025 LuxMeet</p>
          <p className="mt-1">
            Construido con ❤️ usando{' '}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
