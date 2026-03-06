import { useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllContacts, useGetUserProfileByNickname, useRemoveContact, useInitiateVideoCall } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Users, Search, UserPlus, Loader2, MessageCircle, Video, MoreVertical, Trash2 } from 'lucide-react';
import AddContactModal from '../components/AddContactModal';
import { toast } from 'sonner';

export default function ContactsPage() {
  const navigate = useNavigate();
  const { data: contacts = [], isLoading } = useGetAllContacts();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);

  // Get unique nicknames from contacts
  const contactNicknames = useMemo(() => {
    return Array.from(new Set(contacts.map(c => c.contactNickname)));
  }, [contacts]);

  // Filter contacts by search query
  const filteredNicknames = useMemo(() => {
    if (!searchQuery.trim()) return contactNicknames;
    
    const query = searchQuery.toLowerCase();
    return contactNicknames.filter(nickname => 
      nickname.toLowerCase().includes(query)
    );
  }, [contactNicknames, searchQuery]);

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 border-b border-border backdrop-blur-sm bg-card/95">
        <div className="container py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Contactos</h1>
                <p className="text-xs text-muted-foreground">
                  {filteredNicknames.length} {filteredNicknames.length === 1 ? 'contacto' : 'contactos'}
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowAddContact(true)}
              size="icon"
              className="rounded-full h-12 w-12 shadow-lg"
            >
              <UserPlus className="h-5 w-5" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar contactos..."
              className="pl-10 bg-secondary border-0 h-11"
            />
          </div>
        </div>
      </div>

      <div className="container py-4">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-card animate-pulse rounded-xl" />
            ))}
          </div>
        ) : filteredNicknames.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto space-y-6">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto">
                <Users className="h-10 w-10 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold">
                  {searchQuery ? 'No se encontraron contactos' : 'No hay contactos'}
                </h3>
                <p className="text-muted-foreground">
                  {searchQuery 
                    ? 'Intenta con otro término de búsqueda'
                    : 'Agrega contactos para comenzar a chatear y hacer videollamadas'
                  }
                </p>
              </div>
              {!searchQuery && (
                <Button onClick={() => setShowAddContact(true)} className="gap-2" size="lg">
                  <UserPlus className="h-5 w-5" />
                  Agregar Contacto
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredNicknames.map((nickname) => {
              const contact = contacts.find(c => c.contactNickname === nickname);
              return (
                <ContactListItem
                  key={nickname}
                  nickname={nickname}
                  contactPrincipal={contact?.contactPrincipal}
                />
              );
            })}
          </div>
        )}
      </div>

      {showAddContact && <AddContactModal onClose={() => setShowAddContact(false)} />}
    </div>
  );
}

interface ContactListItemProps {
  nickname: string;
  contactPrincipal?: any;
}

function ContactListItem({ nickname, contactPrincipal }: ContactListItemProps) {
  const navigate = useNavigate();
  const { data: contactProfile } = useGetUserProfileByNickname(nickname);
  const { mutateAsync: removeContact, isPending: isRemoving } = useRemoveContact();
  const { mutateAsync: initiateVideoCall, isPending: isInitiatingCall } = useInitiateVideoCall();

  const handleRemove = async () => {
    if (!confirm('¿Eliminar este contacto?')) return;
    
    try {
      await removeContact(nickname);
      toast.success('Contacto eliminado');
    } catch (error) {
      toast.error('Error al eliminar contacto');
    }
  };

  const handleStartChat = () => {
    if (!contactPrincipal) {
      toast.error('No se pudo iniciar el chat');
      return;
    }
    navigate({ to: `/chats/${contactPrincipal.toString()}` });
  };

  const handleStartVideoCall = async () => {
    try {
      await initiateVideoCall(nickname);
      
      // Navigate to video call page with room ID
      navigate({ to: '/videollamada', search: { autoJoin: nickname } });
      toast.success('Iniciando videollamada...');
    } catch (error) {
      console.error('Error iniciando videollamada:', error);
      toast.error('Error al iniciar videollamada');
    }
  };

  if (!contactProfile) {
    return (
      <div className="w-full flex items-center gap-3 p-4 bg-card rounded-xl border border-border">
        <Avatar className="h-14 w-14 border-2 border-border">
          <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
            {nickname.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 text-left min-w-0">
          <p className="font-semibold text-lg truncate">@{nickname}</p>
          <p className="text-sm text-muted-foreground">Cargando perfil...</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={handleStartChat}
            size="icon"
            variant="outline"
            className="rounded-full h-10 w-10"
            disabled={!contactPrincipal}
          >
            <MessageCircle className="h-5 w-5" />
          </Button>
          <Button
            onClick={handleStartVideoCall}
            size="icon"
            variant="outline"
            className="rounded-full h-10 w-10"
            disabled={isInitiatingCall}
          >
            {isInitiatingCall ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Video className="h-5 w-5" />
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full h-10 w-10"
                disabled={isRemoving}
              >
                {isRemoving ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <MoreVertical className="h-5 w-5" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleRemove} className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Eliminar contacto
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex items-center gap-3 p-4 bg-card rounded-xl border border-border hover:border-primary/30 transition-all group">
      <Avatar className="h-14 w-14 border-2 border-border group-hover:border-primary/30 transition-colors">
        <AvatarImage src={contactProfile.profilePicture} alt={contactProfile.name} />
        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary font-bold text-lg">
          {contactProfile.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 text-left min-w-0">
        <p className="font-semibold text-lg truncate">{contactProfile.name}</p>
        <p className="text-sm text-muted-foreground truncate">@{contactProfile.nickname}</p>
      </div>
      <div className="flex gap-2">
        <Button
          onClick={handleStartChat}
          size="icon"
          variant="outline"
          className="rounded-full h-10 w-10"
          title="Enviar mensaje"
        >
          <MessageCircle className="h-5 w-5" />
        </Button>
        <Button
          onClick={handleStartVideoCall}
          size="icon"
          variant="outline"
          className="rounded-full h-10 w-10"
          disabled={isInitiatingCall}
          title="Iniciar videollamada"
        >
          {isInitiatingCall ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Video className="h-5 w-5" />
          )}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full h-10 w-10"
              disabled={isRemoving}
            >
              {isRemoving ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <MoreVertical className="h-5 w-5" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleRemove} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Eliminar contacto
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
