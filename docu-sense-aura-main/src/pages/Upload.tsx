import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { CheckCircle, Edit, Save, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { uploadDocument, getDocumentById, saveCorrections } from '@/utils/api';

const Upload = () => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [document, setDocument] = useState<any>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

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

    setIsProcessing(true);
    setUploadProgress(0);

    try {
      // Show upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Upload document to backend
      const uploadedDoc = await uploadDocument(file);
      
      clearInterval(progressInterval);
      setUploadProgress(100);

      // Success notification
      toast.success('File uploaded successfully!');

      // Fetch the processed document
      setTimeout(async () => {
        try {
          const doc = await getDocumentById(uploadedDoc._id);
          setDocument(doc);
          setIsProcessing(false);
          
          if (doc.status === 'processed') {
            toast.success('Document processed successfully!');
          } else if (doc.status === 'review') {
            toast('Document needs review', { icon: '⚠️' });
          }
        } catch (error) {
          console.error('Error fetching document:', error);
          setIsProcessing(false);
        }
      }, 1000);

    } catch (error: any) {
      console.error('Upload error:', error);
      setIsProcessing(false);
      setUploadProgress(0);
      
      const errorMessage = error.response?.data?.message || 'Upload failed. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleEdit = (fieldName: string, currentValue: string) => {
    setEditingField(fieldName);
    setEditValues({ ...editValues, [fieldName]: currentValue });
  };

  const handleSave = async (fieldName: string) => {
    await saveCorrections(document.id, { [fieldName]: editValues[fieldName] });
    setEditingField(null);
    toast.success('Field updated successfully!');
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6">
          <div className="max-w-6xl mx-auto space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Upload & Process Document</h1>
              <p className="text-muted-foreground mt-1">
                Upload documents for AI-powered extraction and validation
              </p>
            </div>

            {!document && !isProcessing && (
              <Card className="p-12">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,image/*"
                    onChange={handleFileSelect}
                  />
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary transition-colors"
                  >
                    <div className="text-6xl mb-4">📄</div>
                    <h3 className="text-xl font-semibold mb-2">
                      Drop your document here
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      or click to browse
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Supports: PDF, JPG, PNG • Max size: 20MB
                    </p>
                  </motion.div>
                </label>
              </Card>
            )}

            {isProcessing && (
              <Card className="p-8">
                <h3 className="text-lg font-semibold mb-4">Processing Document...</h3>
                <Progress value={uploadProgress} className="mb-2" />
                <p className="text-sm text-muted-foreground">
                  Extracting fields and validating data • {uploadProgress}%
                </p>
              </Card>
            )}

            {document && (
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Document Preview */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Document Preview</h3>
                  <div className="bg-muted rounded-lg h-96 flex items-center justify-center">
                    <p className="text-muted-foreground">Document preview placeholder</p>
                  </div>
                </Card>

                {/* Extracted Fields */}
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">Extracted Fields</h3>
                    <CheckCircle className="h-5 w-5 text-success" />
                  </div>
                  
                  <div className="space-y-4">
                    {document.fields?.map((field: any) => (
                      <div key={field.name} className="border border-border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-muted-foreground">
                            {field.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <ConfidenceBadge confidence={field.confidence} />
                            {editingField === field.name ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleSave(field.name)}
                                >
                                  <Save className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingField(null)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </>
                            ) : (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleEdit(field.name, field.value)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                        {editingField === field.name ? (
                          <Input
                            value={editValues[field.name]}
                            onChange={(e) =>
                              setEditValues({ ...editValues, [field.name]: e.target.value })
                            }
                            autoFocus
                          />
                        ) : (
                          <p className="font-medium">{field.value}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <Button className="w-full mt-6">
                    Approve & Save Document
                  </Button>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Upload;
