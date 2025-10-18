import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'react-hot-toast';

const mockRules = [
  {
    id: '1',
    name: 'Invoice Amount Validation',
    condition: 'Amount > 10000',
    action: 'Require Manual Approval',
    active: true,
  },
  {
    id: '2',
    name: 'PO Mismatch Alert',
    condition: 'PO Number != Invoice PO',
    action: 'Flag for Review',
    active: true,
  },
  {
    id: '3',
    name: 'Low Confidence Check',
    condition: 'Confidence < 70%',
    action: 'Assign to Validator',
    active: false,
  },
];

const Rules = () => {
  const [rules, setRules] = useState(mockRules);
  const [showBuilder, setShowBuilder] = useState(false);
  const [newRule, setNewRule] = useState({
    field: '',
    operator: '',
    value: '',
    action: '',
  });

  const handleToggleRule = (id: string) => {
    setRules(rules.map(rule => 
      rule.id === id ? { ...rule, active: !rule.active } : rule
    ));
    toast.success('Rule status updated');
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(rule => rule.id !== id));
    toast.success('Rule deleted');
  };

  const handleCreateRule = () => {
    toast.success('Rule created successfully!');
    setShowBuilder(false);
  };

  return (
    <div className="flex min-h-screen w-full bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Navbar />
        
        <main className="flex-1 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Validation Rules</h1>
              <p className="text-muted-foreground mt-1">
                Create and manage automated validation rules
              </p>
            </div>
            <Button onClick={() => setShowBuilder(!showBuilder)}>
              <Plus className="h-4 w-4 mr-2" />
              New Rule
            </Button>
          </div>

          {showBuilder && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Rule Builder</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Field</label>
                    <Select value={newRule.field} onValueChange={(value) => setNewRule({...newRule, field: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select field" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="amount">Amount</SelectItem>
                        <SelectItem value="vendor">Vendor</SelectItem>
                        <SelectItem value="confidence">Confidence</SelectItem>
                        <SelectItem value="po_number">PO Number</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Operator</label>
                    <Select value={newRule.operator} onValueChange={(value) => setNewRule({...newRule, operator: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select operator" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="equals">Equals</SelectItem>
                        <SelectItem value="greater">Greater Than</SelectItem>
                        <SelectItem value="less">Less Than</SelectItem>
                        <SelectItem value="contains">Contains</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Value</label>
                    <Input
                      placeholder="Enter value"
                      value={newRule.value}
                      onChange={(e) => setNewRule({...newRule, value: e.target.value})}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Action</label>
                    <Select value={newRule.action} onValueChange={(value) => setNewRule({...newRule, action: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select action" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="approve">Auto Approve</SelectItem>
                        <SelectItem value="flag">Flag for Review</SelectItem>
                        <SelectItem value="reject">Auto Reject</SelectItem>
                        <SelectItem value="assign">Assign to User</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <Button onClick={handleCreateRule}>Create Rule</Button>
                  <Button variant="outline" onClick={() => setShowBuilder(false)}>
                    Cancel
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Active Rules</h3>
            <div className="space-y-3">
              {rules.map((rule, index) => (
                <motion.div
                  key={rule.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="font-medium">{rule.name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        rule.active ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
                      }`}>
                        {rule.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {rule.condition} → {rule.action}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={rule.active}
                      onCheckedChange={() => handleToggleRule(rule.id)}
                    />
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteRule(rule.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Rules;
