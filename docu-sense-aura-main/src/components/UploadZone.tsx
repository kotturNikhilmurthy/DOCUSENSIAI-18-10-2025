import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { toast } from 'react-hot-toast';
import uploadIllustration from '@/assets/upload-illustration.jpg';

interface UploadZoneProps {
  onUpload: (file: File) => void;
}

export const UploadZone = ({ onUpload }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      
      // Validate file size (20MB max)
      if (file.size > 20 * 1024 * 1024) {
        toast.error('File size must be less than 20MB');
        return;
      }
      
      // Validate file type
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        onUpload(file);
        // Don't show success here - let parent component handle it after API confirms
      } else {
        toast.error('Please upload PDF or image files only');
      }
    }
  }, [onUpload]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      
      // Validate file size (20MB max)
      if (file.size > 20 * 1024 * 1024) {
        toast.error('File size must be less than 20MB');
        return;
      }
      
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only PDF, JPG, and PNG files are allowed');
        return;
      }
      
      onUpload(file);
      // Don't show success here - let parent component handle it after API confirms
    }
    
    // Reset input so same file can be uploaded again
    e.target.value = '';
  }, [onUpload]);

  return (
    <Card
      className={`p-8 border-2 border-dashed transition-all duration-200 ${
        isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-border'
      }`}
      onDragEnter={handleDragIn}
      onDragLeave={handleDragOut}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <label className="cursor-pointer">
        <input
          type="file"
          className="hidden"
          accept=".pdf,image/*"
          onChange={handleFileInput}
        />
        <div className="flex flex-col items-center text-center">
          <motion.div
            animate={isDragging ? { scale: 1.1, rotate: 5 } : { scale: 1, rotate: 0 }}
            transition={{ duration: 0.2 }}
            className="mb-4"
          >
            <img 
              src={uploadIllustration} 
              alt="Upload" 
              className="h-24 w-24 object-contain opacity-60"
            />
          </motion.div>
          <div className="flex items-center gap-2 mb-2">
            <Upload className="h-5 w-5 text-primary" />
            <p className="text-lg font-semibold">Upload Document</p>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop or click to browse
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>Supports: PDF, JPG, PNG • Max size: 20MB</span>
          </div>
        </div>
      </label>
    </Card>
  );
};
