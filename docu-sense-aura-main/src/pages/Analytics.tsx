import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Calendar, TrendingUp, FileText, AlertCircle, Clock, CheckCircle, XCircle, Award, BarChart3 } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getAnalytics } from '@/utils/api';
import { toast } from 'react-hot-toast';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent-teal))', 'hsl(var(--accent-violet))', 'hsl(var(--warning))'];

const Analytics = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7'); // days

  useEffect(() => {
    loadAnalytics();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadAnalytics, 30000);
    return () => clearInterval(interval);
  }, [dateRange]);

  const loadAnalytics = async () => {
    try {
      const data = await getAnalytics();
      
      // Add default values if data is empty
      const analyticsData = {
        ...data,
        docsPerDay: data.docsPerDay?.length > 0 ? data.docsPerDay : [],
        topVendors: data.topVendors?.length > 0 ? data.topVendors : [],
        errorCategories: data.errorCategories?.length > 0 ? data.errorCategories : [],
        avgProcessingTime: data.avgProcessingTime?.length > 0 ? data.avgProcessingTime : [],
        confidenceDistribution: data.confidenceDistribution || [],
        docTypeDistribution: data.docTypeDistribution?.length > 0 ? data.docTypeDistribution : [],
        statusDistribution: data.statusDistribution?.length > 0 ? data.statusDistribution : [],
        validationStats: data.validationStats || [],
        successTrend: data.successTrend?.length > 0 ? data.successTrend : [],
        stats: data.stats || {
          totalDocs: 0,
          pendingValidations: 0,
          automatedRate: 0,
          avgProcessingTime: 0,
          avgConfidence: 0
        }
      };
      
      setAnalytics(analyticsData);
    } catch (error) {
      toast.error('Failed to load analytics');
      console.error('Analytics load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    if (!analytics) return;
    
    try {
      // Create CSV data
      const csvData = [
        ['Analytics Report', ''],
        ['Generated', new Date().toLocaleString()],
        [''],
        ['Summary Statistics', ''],
        ['Total Documents', analytics.stats?.totalDocs || 0],
        ['Pending Validations', analytics.stats?.pendingValidations || 0],
        ['Automation Rate', `${analytics.stats?.automatedRate || 0}%`],
        ['Error Rate', `${analytics.stats?.errorRate || 0}%`],
        [''],
        ['Documents Per Day', ''],
        ['Date', 'Count'],
        ...(analytics.docsPerDay?.map((d: any) => [d.date, d.count]) || []),
        [''],
        ['Top Vendors', ''],
        ['Vendor', 'Count'],
        ...(analytics.topVendors?.map((v: any) => [v.vendor, v.count]) || []),
      ];
      
      const csvContent = csvData.map(row => row.join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Analytics report exported successfully!');
    } catch (error) {
      toast.error('Failed to export analytics');
      console.error('Export error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Analytics</h1>
              <p className="text-muted-foreground mt-1">
                Insights and performance metrics • Auto-refreshes every 30s
              </p>
            </div>
            <div className="flex items-center gap-3">
              <select 
                className="px-4 py-2 rounded-lg border border-border bg-background"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                <option value="7">Last 7 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="90">Last 90 Days</option>
              </select>
              <Button onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Summary Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Documents</p>
                  <p className="text-2xl font-bold">{analytics?.stats?.totalDocs || 0}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold">{analytics?.stats?.automatedRate || 0}%</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Review</p>
                  <p className="text-2xl font-bold">{analytics?.stats?.pendingValidations || 0}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-accent-violet/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-accent-violet" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Confidence</p>
                  <p className="text-2xl font-bold">{analytics?.stats?.avgConfidence || 0}%</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-accent-teal/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-accent-teal" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Processing</p>
                  <p className="text-2xl font-bold">{analytics?.stats?.avgProcessingTime || 0}s</p>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Documents Processed */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Documents Processed</h3>
                {analytics?.docsPerDay && analytics.docsPerDay.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analytics.docsPerDay}>
                      <defs>
                        <linearGradient id="colorDocs" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorDocs)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>No document data yet</p>
                    <p className="text-sm mt-1">Upload documents to see processing trends</p>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>

            {/* Top Vendors */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Top Vendors</h3>
                {analytics?.topVendors && analytics.topVendors.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.topVendors} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis type="number" />
                      <YAxis dataKey="vendor" type="category" width={100} />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(var(--accent-teal))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    <div className="text-center">
                      <FileText className="h-12 w-12 mx-auto mb-3 opacity-20" />
                      <p>No vendor data yet</p>
                      <p className="text-sm mt-1">Upload documents to see vendor analytics</p>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>

            {/* Error Categories */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Error Categories</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics?.errorCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry: any) => `${entry.category} ${((entry.count / analytics?.errorCategories.reduce((sum: number, e: any) => sum + e.count, 0)) * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {analytics?.errorCategories.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend 
                      formatter={(value: string, entry: any) => entry.payload.category || entry.value}
                      iconType="circle"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>

            {/* Processing Time */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Avg Processing Time (seconds)</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.avgProcessingTime}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="time"
                      stroke="hsl(var(--accent-violet))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--accent-violet))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>
          </div>

          {/* Additional Analytics Section */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Confidence Score Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Confidence Score Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics?.confidenceDistribution || [
                    { range: '0-70%', count: 0 },
                    { range: '70-85%', count: 0 },
                    { range: '85-95%', count: 0 },
                    { range: '95-100%', count: 0 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>

            {/* Document Type Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Document Type Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics?.docTypeDistribution || [
                        { type: 'Invoice', count: 0 },
                        { type: 'Receipt', count: 0 },
                        { type: 'Payslip', count: 0 }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry: any) => `${entry.type}: ${entry.count}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {(analytics?.docTypeDistribution || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend 
                      formatter={(value: string, entry: any, index: number) => {
                        const item = analytics?.docTypeDistribution?.[index];
                        return item?.type || 'Unknown';
                      }}
                      iconType="circle"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>

            {/* Document Status Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Document Status Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics?.statusDistribution || [
                        { status: 'Processed', count: 0 },
                        { status: 'Pending', count: 0 },
                        { status: 'Review', count: 0 },
                        { status: 'Rejected', count: 0 }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={(entry: any) => `${entry.status}: ${entry.count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      <Cell fill="hsl(var(--success))" />
                      <Cell fill="hsl(var(--warning))" />
                      <Cell fill="hsl(var(--primary))" />
                      <Cell fill="hsl(var(--destructive))" />
                    </Pie>
                    <Tooltip />
                    <Legend 
                      formatter={(value: string, entry: any, index: number) => {
                        const item = analytics?.statusDistribution?.[index];
                        return item?.status || 'Unknown';
                      }}
                      iconType="circle"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>
          </div>

          {/* Validation Metrics Section */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Approval/Rejection Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Validation Results</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics?.validationStats || [
                    { result: 'Approved', count: 0 },
                    { result: 'Rejected', count: 0 },
                    { result: 'Pending Review', count: 0 }
                  ]} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis type="number" />
                    <YAxis dataKey="result" type="category" width={120} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      <Cell fill="hsl(var(--success))" />
                      <Cell fill="hsl(var(--destructive))" />
                      <Cell fill="hsl(var(--warning))" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>

            {/* Processing Success Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Success Rate Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.successTrend || [
                    { date: new Date().toISOString().split('T')[0], rate: 0 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="rate"
                      name="Success Rate %"
                      stroke="hsl(var(--success))"
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--success))', r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Analytics;
