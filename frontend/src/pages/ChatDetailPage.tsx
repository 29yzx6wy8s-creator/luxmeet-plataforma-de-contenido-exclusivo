import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetChatWithUser, useSendMessage, useGetUserProfile, useGetAllContacts, useInitiateVideoCall } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Send, Video, Loader2 } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import { toast } from 'sonner';

export default function ChatDetailPage() {
  const navigate = useNavigate();
  const { contactId } = useParams({ from: '/chats/$contactId' });
  const { identity } = useInternetIdentity();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const contactPrincipal = Principal.fromText(contactId);
  const { data: chat, isLoading } = useGetChatWithUser(contactPrincipal);
  const { data: contactProfile } = useGetUserProfile(contactPrincipal);
  const { data: contacts = [] } = useGetAllContacts();
  const { mutateAsync: sendMessage, isPending } = useSendMessage();
  const { mutateAsync: initiateVideoCall, isPending: isInitiatingCall } = useInitiateVideoCall();

  const myPrincipal = identity?.getPrincipal().toString() || '';

  // Find contact info
  const contact = contacts.find(c => c.contactPrincipal.toString() === contactId);
  const contactNickname = contact?.contactNickname || contactProfile?.nickname;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages]);

  const handleSend = async () => {
    if (!message.trim() || isPending) return;

    const messageContent = message.trim();
    setMessage(''); // Clear input immediately for better UX

    try {
      await sendMessage({
        receiver: contactPrincipal,
        content: messageContent,
        senderPrincipal: myPrincipal,
      });
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      toast.error('Error al enviar mensaje');
      setMessage(messageContent); // Restore message on error
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVideoCall = async () => {
    if (!contactNickname) {
      toast.error('No se pudo iniciar la videollamada. Contacto no encontrado.');
      return;
    }

    try {
      // Use the backend's initiateVideoCall to create a room with the contact
      await initiateVideoCall(contactNickname);
      
      // Generate room ID based on the two principals (same logic as backend)
      const id1 = myPrincipal;
      const id2 = contactId;
      const roomId = id1 < id2 ? `${id1}-${id2}` : `${id2}-${id1}`;
      
      // Navigate to video call page with room ID
      navigate({ to: '/videollamada', search: { roomId } });
    } catch (error) {
      console.error('Error iniciando videollamada:', error);
      toast.error('Error al iniciar videollamada');
    }
  };

  const formatTime = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const displayName = contactNickname || contactProfile?.name || 'Usuario';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="sticky top-0 z-40 border-b border-border backdrop-blur-sm bg-card/95">
        <div className="container py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate({ to: '/chats' })}
                className="rounded-full shrink-0"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <Avatar className="h-11 w-11 border-2 border-border shrink-0">
                <AvatarImage src={contactProfile?.profilePicture} alt={displayName} />
                <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-primary font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-semibold truncate">{displayName}</p>
                {contactNickname && (
                  <p className="text-xs text-muted-foreground truncate">@{contactNickname}</p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleVideoCall}
              disabled={isInitiatingCall || !contactNickname}
              className="rounded-full shrink-0"
              title="Iniciar videollamada"
            >
              {isInitiatingCall ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Video className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="container py-4 space-y-3">
          {!chat || chat.messages.length === 0 ? (
            <div className="text-center py-20">
              <div className="max-w-md mx-auto space-y-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto">
                  <Send className="h-8 w-8 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">Inicia la conversación</h3>
                  <p className="text-muted-foreground text-sm">
                    Envía un mensaje para comenzar a chatear con {displayName}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              {chat.messages.map((msg, index) => {
                const isMyMessage = msg.sender.toString() === myPrincipal;
                return (
                  <div
                    key={`${msg.timestamp}-${index}`}
                    className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'} animate-fade-in`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 shadow-sm ${
                        isMyMessage
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-card border border-border text-foreground rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm break-words whitespace-pre-wrap">{msg.content}</p>
                      <p className={`text-xs mt-1 ${isMyMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-border backdrop-blur-sm bg-card/95">
        <div className="container py-3">
          <div className="flex items-center gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              disabled={isPending}
              className="flex-1 bg-secondary border-0 h-11"
            />
            <Button
              onClick={handleSend}
              disabled={!message.trim() || isPending}
              size="icon"
              className="rounded-full h-11 w-11 shrink-0"
            >
              {isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
