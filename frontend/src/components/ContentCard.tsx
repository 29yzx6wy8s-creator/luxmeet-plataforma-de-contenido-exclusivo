import { useState } from 'react';
import { Content } from '../backend';
import { useCreateCheckoutSession, useDeleteContent, useUpdateContent } from '../hooks/useQueries';
import { useFileUrl } from '../blob-storage/FileStorage';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Heart, Lock, MoreVertical, Trash2, Edit, Loader2, Crown } from 'lucide-react';
import { toast } from 'sonner';

interface ContentCardProps {
  content: Content;
  isOwner?: boolean;
}

export default function ContentCard({ content, isOwner }: ContentCardProps) {
  const [liked, setLiked] = useState(false);
  const { data: mediaUrl } = useFileUrl(content.mediaPath);
  const { mutateAsync: createCheckout, isPending: isProcessingPayment } = useCreateCheckoutSession();
  const { mutateAsync: deleteContent, isPending: isDeleting } = useDeleteContent();
  const { mutateAsync: updateContent } = useUpdateContent();

  const handleLike = async () => {
    setLiked(!liked);
    const newLikes = liked ? content.likes - BigInt(1) : content.likes + BigInt(1);
    await updateContent({ ...content, likes: newLikes });
  };

  const handleUnlock = async () => {
    try {
      const session = await createCheckout([
        {
          productName: content.title,
          productDescription: content.description,
          priceInCents: BigInt(999),
          currency: 'usd',
          quantity: BigInt(1),
        },
      ]);
      window.location.href = session.url;
    } catch (error) {
      toast.error('Error al procesar el pago');
    }
  };

  const handleDelete = async () => {
    if (confirm('¿Estás seguro de eliminar este contenido?')) {
      try {
        await deleteContent(content.id);
        toast.success('Contenido eliminado');
      } catch (error) {
        toast.error('Error al eliminar');
      }
    }
  };

  return (
    <Card className="overflow-hidden group hover:shadow-card-hover transition-all duration-500 border-border/50 glass-effect animate-scale-in">
      <div className="relative aspect-square overflow-hidden bg-muted/30">
        {mediaUrl ? (
          content.category === 'video' ? (
            <video src={mediaUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <img src={mediaUrl} alt={content.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {content.isPremium && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30 backdrop-blur-md flex items-center justify-center">
            <div className="text-center space-y-6 p-6">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-accent/30 blur-2xl rounded-full" />
                <div className="relative h-20 w-20 rounded-full bg-gradient-to-br from-accent to-primary flex items-center justify-center mx-auto shadow-accent-glow">
                  <Crown className="h-10 w-10 text-accent-foreground" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-white font-semibold text-lg">Contenido Premium</p>
                <p className="text-white/70 text-sm">Desbloquea acceso exclusivo</p>
              </div>
              <Button
                onClick={handleUnlock}
                disabled={isProcessingPayment}
                className="gap-2 shadow-accent-glow hover:shadow-glow-lg transition-all"
                size="lg"
              >
                {isProcessingPayment ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    Desbloquear $9.99
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {isOwner && (
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="h-9 w-9 glass-effect shadow-lg">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="glass-effect">
                <DropdownMenuItem className="cursor-pointer">
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} disabled={isDeleting} className="cursor-pointer text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}

        {content.isPremium && (
          <div className="absolute top-3 left-3">
            <Badge className="gap-1 bg-gradient-to-r from-accent to-primary border-0 shadow-accent-glow">
              <Crown className="h-3 w-3" />
              Premium
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="pt-5 pb-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {content.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {content.description}
          </p>
        </div>
      </CardContent>

      <CardFooter className="pt-0 pb-4 flex items-center justify-between border-t border-border/50">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9 border-2 border-primary/20">
            <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
            <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs">
              C
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-muted-foreground">Creador</span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          className={`gap-2 transition-all ${liked ? 'text-accent hover:text-accent' : 'hover:text-accent'}`}
        >
          <Heart className={`h-4 w-4 transition-all ${liked ? 'fill-accent scale-110' : ''}`} />
          <span className="font-semibold">{Number(content.likes)}</span>
        </Button>
      </CardFooter>
    </Card>
  );
}

