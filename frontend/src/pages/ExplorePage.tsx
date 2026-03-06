import { useGetContents } from '../hooks/useQueries';
import ContentCard from '../components/ContentCard';
import { Input } from '@/components/ui/input';
import { Search, TrendingUp } from 'lucide-react';
import { useState } from 'react';

export default function ExplorePage() {
  const { data: contents, isLoading } = useGetContents();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContents = contents?.filter((content) =>
    content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    content.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4">
          <div className="flex items-center gap-3 mb-4">
            <TrendingUp className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Explorar</h1>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar creadores..."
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
                {searchQuery ? 'Intenta con otros términos' : 'Vuelve pronto para descubrir nuevo contenido'}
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
    </div>
  );
}
