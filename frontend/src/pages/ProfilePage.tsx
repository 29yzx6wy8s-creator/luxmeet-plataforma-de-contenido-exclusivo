import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Edit, DollarSign, Crown, User } from 'lucide-react';

export default function ProfilePage() {
  const { data: userProfile, isLoading } = useGetCallerUserProfile();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-12 w-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center mx-auto">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">Perfil no encontrado</p>
        </div>
      </div>
    );
  }

  const monthlyPrice = Number(userProfile.pricing) / 100;

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Perfil</h1>
            <Button size="sm" variant="outline">
              <Edit className="h-4 w-4 mr-2" />
              Editar
            </Button>
          </div>
        </div>
      </div>

      <div className="relative h-48 bg-card border-b border-border">
        <img
          src={userProfile.banner}
          alt="Banner"
          className="w-full h-full object-cover opacity-50"
        />
      </div>

      <div className="container -mt-16 relative z-10 pb-6">
        <div className="flex items-end gap-4 mb-6">
          <Avatar className="h-32 w-32 border-4 border-background">
            <AvatarImage src={userProfile.profilePicture} alt={userProfile.name} />
            <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
              {userProfile.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-2xl font-bold">{userProfile.name}</h2>
              <Badge className="bg-primary/10 text-primary border-primary/20">
                <Crown className="h-3 w-3 mr-1" />
                Premium
              </Badge>
            </div>
            {userProfile.bio && (
              <p className="text-muted-foreground">{userProfile.bio}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-card rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="h-4 w-4 text-primary" />
                <p className="text-sm text-muted-foreground">Suscripción</p>
              </div>
              <p className="text-xl font-bold">${monthlyPrice.toFixed(2)}/mes</p>
            </div>

            <div className="p-4 bg-card rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-1">
                <Crown className="h-4 w-4 text-primary" />
                <p className="text-sm text-muted-foreground">Estado</p>
              </div>
              <p className="text-xl font-bold">Activo</p>
            </div>
          </div>

          <div className="p-4 bg-card rounded-lg border border-border">
            <h3 className="font-semibold mb-3">Estadísticas</h3>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-muted-foreground">Publicaciones</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">0</p>
                <p className="text-sm text-muted-foreground">Suscriptores</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
