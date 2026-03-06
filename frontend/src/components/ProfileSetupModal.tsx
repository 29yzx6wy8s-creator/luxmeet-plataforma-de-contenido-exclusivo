import { useState } from 'react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Sparkles } from 'lucide-react';

export default function ProfileSetupModal() {
  const [nickname, setNickname] = useState('');

  const { mutateAsync: saveProfile, isPending } = useSaveCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nickname.trim()) {
      toast.error('Por favor ingresa tu nickname');
      return;
    }

    // Validate nickname (letters, numbers, no special characters except underscore)
    const nicknameRegex = /^[a-zA-Z0-9_]+$/;
    if (!nicknameRegex.test(nickname.trim())) {
      toast.error('El nickname solo puede contener letras, números y guiones bajos');
      return;
    }

    try {
      await saveProfile({
        name: nickname.trim(),
        bio: '',
        profilePicture: '/assets/generated/default-avatar.dim_200x200.png',
        banner: '/assets/generated/luxmeet-hero-banner.dim_1200x400.png',
        pricing: BigInt(0),
        nickname: nickname.trim(),
        phoneNumber: '',
      });
      toast.success('¡Bienvenido a LuxMeet!');
    } catch (error) {
      toast.error('Error al crear el perfil');
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader className="space-y-6">
          <div className="flex flex-col items-center gap-4">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center animate-pulse">
              <Sparkles className="h-10 w-10 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Bienvenido a LuxMeet
              </DialogTitle>
              <DialogDescription className="text-base text-muted-foreground">
                Elige tu nickname para comenzar
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-3">
            <Label htmlFor="nickname" className="text-base font-medium">
              Tu Nickname
            </Label>
            <Input
              id="nickname"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="usuario123"
              required
              autoFocus
              className="h-12 text-base bg-secondary border-0 focus:ring-2 focus:ring-primary"
              maxLength={20}
            />
            <p className="text-xs text-muted-foreground">
              Puede contener letras, números y guiones bajos
            </p>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold" 
            disabled={isPending || !nickname.trim()}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Creando perfil...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Comenzar
              </>
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
