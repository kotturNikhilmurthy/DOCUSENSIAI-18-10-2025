import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Calendar, User, FileEdit, Upload, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getAuditLogs } from '@/utils/api';

interface AuditLog {
  _id: string;
  user: string;
  action: string;
  document: string;
  documentId?: string;
  field?: string;
  oldValue?: string;
  newValue?: string;
  timestamp: string;
}

const Audit = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAuditLogs();
  }, []);

  const loadAuditLogs = async () => {
    try {
      const logs = await getAuditLogs();
      setAuditLogs(logs);
    } catch (error) {
      console.error('Failed to load audit logs:', error);
      toast.error('Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredLogs = auditLogs.filter(log =>
    log.document.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getActionIcon = (action: string) => {
    if (action.includes('Upload')) return <Upload className="h-5 w-5 text-primary" />;
    if (action.includes('Approved') || action.includes('Processed')) return <CheckCircle className="h-5 w-5 text-success" />;
    if (action.includes('Edit')) return <FileEdit className="h-5 w-5 text-primary" />;
    return <User className="h-5 w-5 text-primary" />;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Audit & History</h1>
            <p className="text-muted-foreground mt-1">
              Track all changes and corrections made to documents
            </p>
          </div>

          <Card className="p-4">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by document or user..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Button variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                Filter by Date
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            {isLoading ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading audit logs...</p>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {searchQuery ? 'No audit logs match your search' : 'No audit logs yet'}
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  {searchQuery ? 'Try a different search term' : 'Upload documents to see activity here'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLogs.map((log, index) => (
                  <motion.div
                    key={log._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div
                      className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => setExpandedLog(expandedLog === log._id ? null : log._id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mt-1">
                            {getActionIcon(log.action)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{log.user}</span>
                              <span className="text-muted-foreground">•</span>
                              <span className="text-sm text-muted-foreground">{log.action}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {log.document}
                            </p>
                            {expandedLog === log._id && log.field && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-3 p-3 bg-muted rounded-lg"
                              >
                                <div className="grid grid-cols-3 gap-4 text-sm">
                                  <div>
                                    <span className="text-muted-foreground">Field:</span>
                                    <p className="font-medium">{log.field}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Old Value:</span>
                                    <p className="font-medium line-through text-destructive">{log.oldValue || 'N/A'}</p>
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">New Value:</span>
                                    <p className="font-medium text-green-500">{log.newValue || 'N/A'}</p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">{formatTimestamp(log.timestamp)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Audit;
