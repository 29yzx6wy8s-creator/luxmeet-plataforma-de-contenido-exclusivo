import { useGetContents, useGetCallerUserProfile } from '../hooks/useQueries';
import ContentCard from '../components/ContentCard';
import CreateContentModal from '../components/CreateContentModal';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

export default function HomePage() {
  const { data: contents, isLoading } = useGetContents();
  const { data: userProfile } = useGetCallerUserProfile();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const feedContents = contents || [];
  const filteredContents = feedContents.filter((content) =>
    content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    content.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">LuxMeet</h1>
            <Button
              onClick={() => setShowCreateModal(true)}
              size="icon"
              className="rounded-full"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar contenido..."
              className="pl-10 bg-secondary border-0"
            />
          </div>
        </div>
      </div>

      <div className="container py-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-96 bg-card animate-pulse rounded-lg" />
            ))}
          </div>
        ) : filteredContents.length === 0 ? (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto space-y-4">
              <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center mx-auto">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold">
                {searchQuery ? 'No se encontraron resultados' : 'No hay contenido disponible'}
              </h3>
              <p className="text-muted-foreground">
                {searchQuery ? 'Intenta con otros términos' : 'Sé el primero en compartir contenido'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredContents.map((content) => (
              <ContentCard key={content.id} content={content} />
            ))}
          </div>
        )}
      </div>

      {showCreateModal && <CreateContentModal onClose={() => setShowCreateModal(false)} />}
    </div>
  );
}
