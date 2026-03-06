import { useState } from 'react';
import { useAddContact, useGetAllContacts, useSearchUsersByNickname } from '../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserPlus, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AddContactModalProps {
  onClose: () => void;
}

export default function AddContactModal({ onClose }: AddContactModalProps) {
  const [nickname, setNickname] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: existingContacts = [] } = useGetAllContacts();
  const { data: searchResults = [], isLoading: isSearching } = useSearchUsersByNickname(searchTerm);
  const { mutateAsync: addContact, isPending: isAdding } = useAddContact();

  const isContactAlreadyAdded = (nick: string): boolean => {
    return existingContacts.some(c => c.contactNickname.toLowerCase() === nick.toLowerCase());
  };

  const handleNicknameChange = (value: string) => {
    setNickname(value);
    // Trigger search after a short delay
    if (value.trim().length > 0) {
      setSearchTerm(value.trim());
    } else {
      setSearchTerm('');
    }
  };

  const handleAddContact = async () => {
    if (!nickname.trim()) {
      toast.error('Por favor ingresa un nickname');
      return;
    }

    // Validate nickname format
    const nicknameRegex = /^[a-zA-Z0-9_]+$/;
    if (!nicknameRegex.test(nickname.trim())) {
      toast.error('El nickname solo puede contener letras, números y guiones bajos');
      return;
    }

    if (isContactAlreadyAdded(nickname.trim())) {
      toast.error('Este contacto ya está agregado');
      return;
    }

    // Check if user exists
    if (searchResults.length === 0) {
      toast.error('Usuario no encontrado. Verifica el nickname.');
      return;
    }

    try {
      await addContact(nickname.trim());
      toast.success('Contacto agregado exitosamente');
      onClose();
    } catch (error: any) {
      console.error('Error adding contact:', error);
      if (error.message?.includes('No autorizado')) {
        toast.error('No tienes permiso para agregar contactos');
      } else if (error.message?.includes('Usuario no encontrado')) {
        toast.error('Usuario no encontrado');
      } else {
        toast.error('Error al agregar contacto');
      }
    }
  };

  const userExists = searchResults.length > 0 && searchTerm.length > 0;
  const showValidation = nickname.trim().length > 0;
  const isValidFormat = /^[a-zA-Z0-9_]+$/.test(nickname.trim());

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <UserPlus className="h-6 w-6 text-primary" />
            Agregar Contacto
          </DialogTitle>
          <DialogDescription>
            Ingresa el nickname del usuario que deseas agregar
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-3">
            <Label htmlFor="nickname-input" className="text-base font-medium">
              Nickname del Usuario
            </Label>
            <div className="relative">
              <Input
                id="nickname-input"
                value={nickname}
                onChange={(e) => handleNicknameChange(e.target.value)}
                placeholder="usuario123"
                className="pr-10 bg-secondary border-0 h-11"
                autoFocus
              />
              {isSearching && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-muted-foreground" />
              )}
              {!isSearching && showValidation && isValidFormat && userExists && (
                <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-green-500" />
              )}
              {!isSearching && showValidation && (!isValidFormat || (searchTerm.length > 0 && !userExists)) && (
                <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-yellow-500" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Puede contener letras, números y guiones bajos
            </p>
            {showValidation && !isValidFormat && (
              <p className="text-xs text-yellow-500">
                El nickname solo puede contener letras, números y guiones bajos
              </p>
            )}
            {showValidation && isValidFormat && searchTerm.length > 0 && !userExists && !isSearching && (
              <p className="text-xs text-destructive">
                No se encontró un usuario con este nickname
              </p>
            )}
            {showValidation && isValidFormat && userExists && (
              <div className="flex items-start gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-green-500">Usuario encontrado</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {searchResults[0].name} (@{searchResults[0].nickname})
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleAddContact}
              disabled={!nickname.trim() || !isValidFormat || !userExists || isAdding}
              className="flex-1 h-11"
            >
              {isAdding ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Agregando...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-5 w-5" />
                  Agregar Contacto
                </>
              )}
            </Button>
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Nota:</strong> Solo puedes agregar usuarios que existen en la plataforma. 
              Busca por su nickname para verificar que estén registrados.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
