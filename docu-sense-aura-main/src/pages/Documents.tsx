import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { Search, FileText, Filter, Trash2, Eye } from 'lucide-react';
import { getDocuments, deleteDocument } from '@/utils/api';
import { toast } from 'react-hot-toast';
import emptyDocs from '@/assets/empty-docs.jpg';

const Documents = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const docs = await getDocuments();
      setDocuments(docs);
    } catch (error) {
      toast.error('Failed to load documents');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.vendor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (docId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    
    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteDocument(docId);
      toast.success('Document deleted successfully');
      loadDocuments(); // Reload documents
    } catch (error) {
      toast.error('Failed to delete document');
      console.error('Delete error:', error);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Documents</h1>
            <p className="text-muted-foreground mt-1">
              View and manage all processed documents
            </p>
          </div>

          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>
          </Card>

          {isLoading ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">Loading documents...</p>
            </Card>
          ) : filteredDocuments.length === 0 ? (
            <Card className="p-12 text-center">
              <img 
                src={emptyDocs} 
                alt="No documents" 
                className="h-48 w-48 mx-auto mb-4 opacity-50"
              />
              <h3 className="text-lg font-semibold mb-2">No documents found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'Try adjusting your search' : 'Upload your first document to get started'}
              </p>
              <Button onClick={() => window.location.href = '/upload'}>
                Upload Document
              </Button>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDocuments.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className="p-6 hover-lift cursor-pointer group"
                    onClick={() => navigate(`/documents/${doc.id}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <ConfidenceBadge confidence={doc.confidence} />
                    </div>
                    <h3 className="font-semibold mb-2">{doc.type}</h3>
                    <p className="text-sm text-muted-foreground mb-1">{doc.vendor}</p>
                    <p className="text-xs text-muted-foreground">{doc.date}</p>
                    <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        doc.status === 'processed' ? 'bg-success/10 text-success' :
                        doc.status === 'pending' ? 'bg-warning/10 text-warning' :
                        'bg-destructive/10 text-destructive'
                      }`}>
                        {doc.status}
                      </span>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.location.href = `/documents/${doc.id}`;
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          onClick={(e) => handleDelete(doc.id, e)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Documents;
