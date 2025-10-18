import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Save, 
  CheckCircle, 
  XCircle, 
  Download, 
  Copy,
  ZoomIn,
  ZoomOut,
  FileText,
  AlertCircle
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getDocumentById, saveCorrections, exportDocument } from '@/utils/api';
import { toast } from 'react-hot-toast';
import { ConfidenceBadge } from '@/components/ConfidenceBadge';

interface ExtractedField {
  value: string;
  confidence: number;
  edited?: boolean;
  originalValue?: string;
}

const DocumentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editedFields, setEditedFields] = useState<Record<string, any>>({});
  const [zoom, setZoom] = useState(100);
  const [activeTab, setActiveTab] = useState('employee');

  useEffect(() => {
    loadDocument();
  }, [id]);

  const loadDocument = async () => {
    try {
      const doc = await getDocumentById(id!);
      console.log('📄 Document loaded:', doc);
      console.log('📋 Extracted Fields:', doc?.extractedFields);
      setDocument(doc);
    } catch (error) {
      toast.error('Failed to load document');
      console.error('Load error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldEdit = (section: string, field: string, value: string) => {
    setEditedFields({
      ...editedFields,
      [`${section}.${field}`]: {
        value,
        edited: true,
        originalValue: document?.extractedFields?.[section]?.[field]?.value
      }
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveCorrections(id!, editedFields);
      toast.success('Changes saved successfully!');
      loadDocument(); // Reload to get updated data
      setEditedFields({});
    } catch (error) {
      toast.error('Failed to save changes');
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleApprove = async () => {
    try {
      // Save any pending edits first
      if (Object.keys(editedFields).length > 0) {
        await saveCorrections(id!, editedFields);
      }
      // TODO: Update document status to 'approved'
      toast.success('Document approved successfully!');
      navigate('/documents');
    } catch (error) {
      toast.error('Failed to approve document');
    }
  };

  const handleReject = async () => {
    try {
      // TODO: Update document status to 'rejected'
      toast.success('Document rejected');
      navigate('/documents');
    } catch (error) {
      toast.error('Failed to reject document');
    }
  };

  const handleExport = async () => {
    try {
      await exportDocument(id!, 'csv');
      toast.success('Document exported successfully!');
    } catch (error) {
      toast.error('Failed to export document');
    }
  };

  const handleMarkDuplicate = () => {
    toast.success('Document marked as duplicate');
    // TODO: Implement duplicate marking logic
  };

  const getFieldValue = (section: string, field: string) => {
    const editKey = `${section}.${field}`;
    if (editedFields[editKey]) {
      return editedFields[editKey].value;
    }
    const fieldData = document?.extractedFields?.[section]?.[field];
    console.log(`🔍 Getting ${section}.${field}:`, fieldData);
    if (fieldData && typeof fieldData === 'object' && 'value' in fieldData) {
      return fieldData.value || '';
    }
    return '';
  };

  const getFieldConfidence = (section: string, field: string) => {
    const fieldData = document?.extractedFields?.[section]?.[field];
    if (fieldData && typeof fieldData === 'object' && 'confidence' in fieldData) {
      return fieldData.confidence || 0;
    }
    return 0;
  };

  const isFieldEdited = (section: string, field: string) => {
    const editKey = `${section}.${field}`;
    return editedFields[editKey]?.edited || false;
  };

  const formatFieldName = (field: string) => {
    // Convert camelCase to readable format
    return field
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Document not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/documents')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Document Verification</h1>
                <p className="text-sm text-muted-foreground">
                  {document.type} • Uploaded {new Date(document.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkDuplicate}
              >
                <Copy className="h-4 w-4 mr-2" />
                Mark Duplicate
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSave}
                disabled={isSaving || Object.keys(editedFields).length === 0}
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleReject}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
              <Button
                size="sm"
                onClick={handleApprove}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </div>
          </div>

          {/* Split-Screen Layout */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Left Panel - Document Preview */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Document Preview</h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom(Math.max(50, zoom - 10))}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">{zoom}%</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setZoom(Math.min(200, zoom + 10))}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="border rounded-lg overflow-auto bg-muted/20" style={{ height: '600px' }}>
                {document.fileUrl?.endsWith('.pdf') ? (
                  <iframe
                    src={document.fileUrl}
                    className="w-full h-full"
                    style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
                    title="Document Preview"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <img
                      src={document.fileUrl || '/placeholder-doc.png'}
                      alt="Document"
                      style={{ transform: `scale(${zoom / 100})` }}
                      className="max-w-full h-auto"
                    />
                  </div>
                )}
              </div>

              {/* File Metadata */}
              <div className="mt-4 p-4 bg-muted/50 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Filename:</span>
                  <span className="font-medium">{document.filename || 'document.pdf'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Size:</span>
                  <span className="font-medium">{document.fileSize || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="font-medium">{document.type}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Overall Confidence:</span>
                  <ConfidenceBadge confidence={document.confidence} />
                </div>
              </div>
            </Card>

            {/* Right Panel - Extraction Results */}
            <Card className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="employee">Employee Info</TabsTrigger>
                  <TabsTrigger value="finance">Finance Data</TabsTrigger>
                  <TabsTrigger value="validation">Validation</TabsTrigger>
                </TabsList>

                {/* Employee Info Tab */}
                <TabsContent value="employee" className="space-y-4 mt-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {['employeeId', 'name', 'email', 'department', 'designation'].map((field) => (
                      <Card key={field} className={`p-4 ${isFieldEdited('employeeData', field) ? 'border-primary' : ''}`}>
                        <div className="flex items-start justify-between mb-2">
                          <Label htmlFor={field} className="text-sm font-medium">
                            {formatFieldName(field)}
                          </Label>
                          <ConfidenceBadge confidence={getFieldConfidence('employeeData', field)} />
                        </div>
                        <Input
                          id={field}
                          value={getFieldValue('employeeData', field)}
                          onChange={(e) => handleFieldEdit('employeeData', field, e.target.value)}
                          className="mt-1"
                          placeholder={`Enter ${formatFieldName(field).toLowerCase()}`}
                        />
                        {isFieldEdited('employeeData', field) && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Original: {document?.extractedFields?.employeeData?.[field]?.value || 'N/A'}
                          </p>
                        )}
                      </Card>
                    ))}
                  </motion.div>
                </TabsContent>

                {/* Finance Data Tab */}
                <TabsContent value="finance" className="space-y-4 mt-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {['vendor', 'invoiceNumber', 'amount', 'currency', 'date', 'dueDate', 'taxAmount', 'totalAmount'].map((field) => (
                      <Card key={field} className={`p-4 ${isFieldEdited('financeData', field) ? 'border-primary' : ''}`}>
                        <div className="flex items-start justify-between mb-2">
                          <Label htmlFor={field} className="text-sm font-medium">
                            {formatFieldName(field)}
                          </Label>
                          <ConfidenceBadge confidence={getFieldConfidence('financeData', field)} />
                        </div>
                        <Input
                          id={field}
                          value={getFieldValue('financeData', field)}
                          onChange={(e) => handleFieldEdit('financeData', field, e.target.value)}
                          className="mt-1"
                          placeholder={`Enter ${formatFieldName(field).toLowerCase()}`}
                        />
                        {isFieldEdited('financeData', field) && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Original: {document?.extractedFields?.financeData?.[field]?.value || 'N/A'}
                          </p>
                        )}
                      </Card>
                    ))}

                    {/* Line Items */}
                    {document?.extractedFields?.financeData?.line_items && (
                      <Card className="p-4">
                        <h4 className="font-semibold mb-3">Line Items</h4>
                        <div className="space-y-2">
                          {document.extractedFields.financeData.line_items.map((item: any, index: number) => (
                            <div key={index} className="p-3 bg-muted/50 rounded-lg text-sm">
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <span className="text-muted-foreground">Description:</span>
                                  <p className="font-medium">{item.description?.value || 'N/A'}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Qty:</span>
                                  <p className="font-medium">{item.quantity?.value || 'N/A'}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Unit Price:</span>
                                  <p className="font-medium">{item.unit_price?.value || 'N/A'}</p>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Amount:</span>
                                  <p className="font-medium">{item.amount?.value || 'N/A'}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    )}
                  </motion.div>
                </TabsContent>

                {/* Validation Report Tab */}
                <TabsContent value="validation" className="space-y-4 mt-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      {document.validationReport?.isValid ? (
                        <>
                          <CheckCircle className="h-5 w-5 text-success" />
                          <span className="font-semibold text-success">All Validations Passed</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-5 w-5 text-destructive" />
                          <span className="font-semibold text-destructive">
                            {document.validationReport?.errors?.length || 0} Validation Issues
                          </span>
                        </>
                      )}
                    </div>

                    {document.validationReport?.errors?.length > 0 ? (
                      document.validationReport.errors.map((error: any, index: number) => (
                        <Card key={index} className="p-4 border-destructive/50">
                          <div className="flex items-start gap-3">
                            <XCircle className="h-5 w-5 text-destructive mt-0.5" />
                            <div className="flex-1">
                              <h4 className="font-semibold text-sm">{error.field}</h4>
                              <p className="text-sm text-muted-foreground mt-1">{error.message}</p>
                              {error.suggestion && (
                                <p className="text-sm text-primary mt-2">
                                  💡 Suggestion: {error.suggestion}
                                </p>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))
                    ) : (
                      <Card className="p-6 text-center">
                        <CheckCircle className="h-12 w-12 text-success mx-auto mb-3" />
                        <p className="text-muted-foreground">
                          No validation errors found. Document is ready for approval.
                        </p>
                      </Card>
                    )}

                    {/* Audit Timeline */}
                    <Card className="p-4 mt-6">
                      <h4 className="font-semibold mb-3">Audit Timeline</h4>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                          <div>
                            <p className="text-sm font-medium">Document Uploaded</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(document.createdAt).toLocaleString()} • System
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="h-2 w-2 rounded-full bg-success mt-2" />
                          <div>
                            <p className="text-sm font-medium">AI Processing Completed</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(document.processedAt || document.createdAt).toLocaleString()} • AI Engine
                            </p>
                          </div>
                        </div>
                        {Object.keys(editedFields).length > 0 && (
                          <div className="flex items-start gap-3">
                            <div className="h-2 w-2 rounded-full bg-warning mt-2" />
                            <div>
                              <p className="text-sm font-medium">Manual Corrections Made</p>
                              <p className="text-xs text-muted-foreground">
                                {Object.keys(editedFields).length} field(s) edited • Pending Save
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DocumentDetail;
