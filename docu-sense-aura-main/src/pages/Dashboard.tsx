import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { StatCard } from '@/components/StatCard';
import { UploadZone } from '@/components/UploadZone';
import { Card } from '@/components/ui/card';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';
import { getDocuments, getDashboardStats, uploadDocument } from '@/utils/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalDocs: 0,
    pendingValidations: 0,
    automatedRate: 0,
    errorRate: 0,
    avgConfidence: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [docs, dashStats] = await Promise.all([
        getDocuments(),
        getDashboardStats()
      ]);
      setDocuments(docs.slice(0, 5)); // Show only 5 recent
      setStats(dashStats);
    } catch (error) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpload = async (file: File) => {
    try {
      const uploadedDoc = await uploadDocument(file);
      toast.success('File uploaded successfully!');
      
      // Wait a moment then reload dashboard data
      setTimeout(() => {
        loadDashboardData();
      }, 1000);
    } catch (error: any) {
      console.error('Upload error:', error);
      const errorMessage = error.response?.data?.message || 'Upload failed. Please try again.';
      toast.error(errorMessage);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6 space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Documents"
              value={stats.totalDocs.toLocaleString()}
              icon={FileText}
              trend="+12% from last month"
              trendUp
            />
            <StatCard
              title="Pending Validations"
              value={stats.pendingValidations}
              icon={AlertCircle}
              trend="-8% from last week"
              trendUp
            />
            <StatCard
              title="Automation Rate"
              value={`${stats.automatedRate}%`}
              icon={TrendingUp}
              trend="+3% improvement"
              trendUp
            />
            <StatCard
              title="Error Rate"
              value={`${stats.errorRate}%`}
              icon={TrendingDown}
              trend="-1.2% from last month"
              trendUp
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Upload Zone */}
            <div className="lg:col-span-1">
              <UploadZone onUpload={handleUpload} />
            </div>

            {/* Recent Documents */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Recent Documents</h2>
                <div className="space-y-3">
                  {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Loading documents...
                    </div>
                  ) : documents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No documents yet. Upload one to get started!
                    </div>
                  ) : (
                    documents.map((doc) => (
                      <motion.div
                        key={doc.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/documents/${doc.id}`)}
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FileText className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{doc.type}</p>
                            <p className="text-sm text-muted-foreground">
                              {doc.vendor} • {doc.date}
                            </p>
                          </div>
                        </div>
                        <ConfidenceBadge confidence={doc.confidence} />
                      </motion.div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
