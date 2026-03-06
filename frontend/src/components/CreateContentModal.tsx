import { useState } from 'react';
import { useAddContent } from '../hooks/useQueries';
import { useFileUpload } from '../blob-storage/FileStorage';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Upload, Loader2, Image, Video } from 'lucide-react';

interface CreateContentModalProps {
  onClose: () => void;
}

export default function CreateContentModal({ onClose }: CreateContentModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'photo' | 'video'>('photo');
  const [isPremium, setIsPremium] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { identity } = useInternetIdentity();
  const { mutateAsync: addContent, isPending } = useAddContent();
  const { uploadFile } = useFileUpload();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const fileType = selectedFile.type.startsWith('video/') ? 'video' : 'photo';
      setCategory(fileType);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !file || !identity) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    setIsUploading(true);
    try {
      const path = `content/${Date.now()}-${file.name}`;
      await uploadFile(path, file);

      await addContent({
        id: `content-${Date.now()}`,
        creator: identity.getPrincipal(),
        title: title.trim(),
        description: description.trim(),
        mediaPath: path,
        isPremium,
        category,
        likes: BigInt(0),
      });

      toast.success('Contenido publicado exitosamente');
      onClose();
    } catch (error) {
      toast.error('Error al publicar el contenido');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Crear Nuevo Contenido</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div>
            <Label>Archivo *</Label>
            <div className="mt-2">
              <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {file ? (
                  <div className="text-center space-y-2">
                    {category === 'video' ? (
                      <Video className="h-12 w-12 mx-auto text-primary" />
                    ) : (
                      <Image className="h-12 w-12 mx-auto text-primary" />
                    )}
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">Click para cambiar</p>
                  </div>
                ) : (
                  <div className="text-center space-y-2">
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click para subir foto o video
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div>
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título del contenido"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe tu contenido..."
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="category">Categoría</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as 'photo' | 'video')}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="photo">Foto</SelectItem>
                <SelectItem value="video">Video</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div className="space-y-1">
              <Label htmlFor="premium">Contenido Premium</Label>
              <p className="text-sm text-muted-foreground">
                Solo suscriptores podrán ver este contenido
              </p>
            </div>
            <Switch
              id="premium"
              checked={isPremium}
              onCheckedChange={setIsPremium}
            />
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending || isUploading} className="flex-1">
              {isPending || isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Publicando...
                </>
              ) : (
                'Publicar'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
