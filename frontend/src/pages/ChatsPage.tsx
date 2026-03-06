import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllChats, useGetUserProfile, useGetAllContacts } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Search, UserPlus, Loader2 } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import AddContactModal from '../components/AddContactModal';

export default function ChatsPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: chats = [], isLoading } = useGetAllChats();
  const { data: contacts = [] } = useGetAllContacts();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddContact, setShowAddContact] = useState(false);

  const myPrincipal = identity?.getPrincipal().toString() || '';

  // Get unique chat participants (excluding self)
  const chatParticipants = chats.map((chat) => {
    const otherParticipant = chat.participants.find(p => p.toString() !== myPrincipal);
    return otherParticipant;
  }).filter(Boolean) as Principal[];

  const filteredChats = chats.filter((chat) => {
    const otherParticipant = chat.participants.find(p => p.toString() !== myPrincipal);
    if (!otherParticipant) return false;
    
    if (!searchQuery.trim()) return true;
    
    // Find contact info for this participant
    const contact = contacts.find(c => c.contactPrincipal.toString() === otherParticipant.toString());
    if (contact) {
      return contact.contactNickname.toLowerCase().includes(searchQuery.toLowerCase());
    }
    
    return otherParticipant.toString().toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 border-b border-border backdrop-blur-sm bg-card/95">
        <div className="container py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Chats</h1>
                <p className="text-xs text-muted-foreground">
                  {filteredChats.length} {filteredChats.length === 1 ? 'conversación' : 'conversaciones'}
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
              placeholder="Buscar conversaciones..."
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
        ) : filteredChats.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto space-y-6">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto">
                <MessageCircle className="h-10 w-10 text-primary" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold">
                  {searchQuery ? 'No se encontraron conversaciones' : 'No hay conversaciones'}
                </h3>
                <p className="text-muted-foreground">
                  {searchQuery 
                    ? 'Intenta con otro término de búsqueda'
                    : 'Agrega contactos y envía un mensaje para comenzar a chatear'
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
            {filteredChats.map((chat) => {
              const otherParticipant = chat.participants.find(p => p.toString() !== myPrincipal);
              if (!otherParticipant) return null;

              const lastMessage = chat.messages[chat.messages.length - 1];
              const isMyMessage = lastMessage?.sender.toString() === myPrincipal;
              const contact = contacts.find(c => c.contactPrincipal.toString() === otherParticipant.toString());

              return (
                <ChatListItem
                  key={otherParticipant.toString()}
                  contactId={otherParticipant}
                  contactNickname={contact?.contactNickname}
                  lastMessage={lastMessage?.content || ''}
                  isMyMessage={isMyMessage}
                  timestamp={lastMessage?.timestamp}
                  onClick={() => navigate({ to: `/chats/${otherParticipant.toString()}` })}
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

interface ChatListItemProps {
  contactId: Principal;
  contactNickname?: string;
  lastMessage: string;
  isMyMessage: boolean;
  timestamp?: bigint;
  onClick: () => void;
}

function ChatListItem({ contactId, contactNickname, lastMessage, isMyMessage, timestamp, onClick }: ChatListItemProps) {
  const { data: contactProfile } = useGetUserProfile(contactId);

  const formatTime = (ts?: bigint) => {
    if (!ts) return '';
    const date = new Date(Number(ts) / 1000000);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Ahora';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  const displayName = contactNickname || contactProfile?.name || 'Usuario';
  const displayNickname = contactNickname || contactProfile?.nickname;

  if (!contactProfile) {
    return (
      <button
        onClick={onClick}
        className="w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors rounded-xl border border-transparent hover:border-border"
      >
        <Avatar className="h-14 w-14 border-2 border-border">
          <AvatarFallback className="bg-primary/10 text-primary">
            <Loader2 className="h-6 w-6 animate-spin" />
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 text-left">
          <p className="font-medium text-muted-foreground">Cargando...</p>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors rounded-xl border border-transparent hover:border-border"
    >
      <Avatar className="h-14 w-14 border-2 border-border">
        <AvatarImage src={contactProfile.profilePicture} alt={displayName} />
        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary font-bold text-lg">
          {displayName.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 text-left min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p className="font-semibold text-lg truncate">{displayName}</p>
          {timestamp && (
            <span className="text-xs text-muted-foreground ml-2 shrink-0">
              {formatTime(timestamp)}
            </span>
          )}
        </div>
        {displayNickname && (
          <p className="text-xs text-muted-foreground truncate mb-1">@{displayNickname}</p>
        )}
        {lastMessage && (
          <p className="text-sm text-muted-foreground truncate">
            {isMyMessage && <span className="text-primary">Tú: </span>}
            {lastMessage}
          </p>
        )}
      </div>
    </button>
  );
}
