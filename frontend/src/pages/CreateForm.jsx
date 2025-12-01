import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Database, X, Trash2, Eye, Settings } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { shouldShowQuestion } from '../lib/logicEngine';

export default function CreateForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [previewMode, setPreviewMode] = useState(false);
  const [previewAnswers, setPreviewAnswers] = useState({});
  
  const [bases, setBases] = useState([]);
  const [tables, setTables] = useState([]);
  const [fields, setFields] = useState([]);
  
  const [selectedBase, setSelectedBase] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  
  const [formTitle, setFormTitle] = useState('');
  const [formQuestions, setFormQuestions] = useState([]);

  useEffect(() => {
    api.get('/forms/bases').then(res => setBases(res.data)).catch(console.error);
  }, []);

  const handleBaseSelect = async (base) => {
    setSelectedBase(base);
    const res = await api.get(`/forms/tables/${base.id}`);
    setTables(res.data);
    setStep(1);
  };

  const handleTableSelect = async (table) => {
    setSelectedTable(table);
    setFormTitle(table.name || 'New Form');
    const res = await api.get(`/forms/tables/${selectedBase.id}`);
    const selectedTableData = res.data.find(t => t.id === table.id);
    
    const supportedTypes = ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelects', 'url', 'multipleAttachments'];
    const validFields = selectedTableData.fields.filter(f => supportedTypes.includes(f.type));
    setFields(validFields);
    setStep(2);
  };

  const toggleField = (field) => {
    const exists = formQuestions.find(q => q.airtableFieldId === field.id);
    if (exists) {
      setFormQuestions(prev => prev.filter(q => q.airtableFieldId !== field.id));
    } else {
      const isSelect = field.type === 'singleSelect' || field.type === 'multipleSelects';
      
      let defaultOptions = [];
      if (isSelect && field.options && field.options.choices) {
        defaultOptions = field.options.choices.map(choice => ({
          label: choice.name,
          value: choice.name
        }));
      }

      setFormQuestions(prev => [...prev, {
        questionKey: `q_${field.id}`,
        airtableFieldId: field.id,
        label: field.name,
        originalName: field.name,
        type: field.type,
        options: defaultOptions, 
        required: false,
        conditionalRules: { logic: 'AND', conditions: [] }
      }]);
    }
  };

  const updateQuestion = (index, key, value) => {
    const updated = [...formQuestions];
    updated[index][key] = value;
    setFormQuestions(updated);
  };

  const updateConditionalLogic = (qIndex, logic) => {
    const updated = [...formQuestions];
    updated[qIndex].conditionalRules.logic = logic;
    setFormQuestions(updated);
  };

  const addCondition = (qIndex) => {
    const updated = [...formQuestions];
    updated[qIndex].conditionalRules.conditions.push({
      questionKey: '',
      operator: 'equals',
      value: ''
    });
    setFormQuestions(updated);
  };

  const removeCondition = (qIndex, cIndex) => {
    const updated = [...formQuestions];
    updated[qIndex].conditionalRules.conditions.splice(cIndex, 1);
    setFormQuestions(updated);
  };

  const updateCondition = (qIndex, cIndex, field, value) => {
    const updated = [...formQuestions];
    updated[qIndex].conditionalRules.conditions[cIndex][field] = value;
    setFormQuestions(updated);
  };

  const removeQuestion = (index) => {
    setFormQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const saveForm = async () => {
    if (!formTitle.trim()) {
      alert("Form needs a title");
      return;
    }
    
    if (formQuestions.length === 0) {
      alert("Add at least one question");
      return;
    }

    for (const q of formQuestions) {
      if (!q.label.trim()) {
        alert(`Question "${q.originalName}" needs a label`);
        return;
      }
    }

    try {
      await api.post('/forms/create', {
        baseId: selectedBase.id,
        tableId: selectedTable.id,
        title: formTitle,
        questions: formQuestions
      });
      navigate('/dashboard');
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to create form');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto p-8">
        
        {step === 0 && (
          <div className="space-y-4">
            <div className="text-center space-y-2 mb-8">
              <h1 className="text-3xl font-bold text-foreground">Create a New Form</h1>
              <p className="text-muted-foreground">Select an Airtable base to get started</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {bases.map(base => (
                <Card key={base.id} className="cursor-pointer hover:border-primary hover:shadow-lg transition-all" onClick={() => handleBaseSelect(base)}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5 text-foreground" />
                      {base.name}
                    </CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <Button variant="ghost" onClick={() => setStep(0)} className="mb-4">← Back to Bases</Button>
            <h1 className="text-2xl font-bold text-foreground">Select Table in {selectedBase.name}</h1>
            <p className="text-muted-foreground">Choose a table with existing fields</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tables.map(table => (
                <Card key={table.id} className="cursor-pointer hover:border-primary hover:shadow-lg transition-all" onClick={() => handleTableSelect(table)}>
                  <CardHeader>
                    <CardTitle className="text-sm">{table.name}</CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}

        {step === 2 && !previewMode && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-3 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Available Fields</CardTitle>
                  <CardDescription>Click to add to form</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2">
                  {fields.map(f => {
                    const isSelected = formQuestions.some(q => q.airtableFieldId === f.id);
                    return (
                      <Button
                        key={f.id}
                        variant={isSelected ? "default" : "outline"}
                        size="sm"
                        onClick={() => toggleField(f)}
                        className="justify-start text-xs"
                      >
                        {f.name} <span className="ml-auto text-xs opacity-60">({f.type})</span>
                      </Button>
                    );
                  })}
                </CardContent>
              </Card>
            </div>

            <div className="md:col-span-9 space-y-6">
              <div className="flex justify-between items-center">
                <Button variant="ghost" onClick={() => setStep(1)}>← Back to Tables</Button>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setPreviewMode(true)}>
                    <Eye className="h-4 w-4 mr-2 text-foreground" /> Preview
                  </Button>
                  <Button onClick={saveForm}>Save Form</Button>
                </div>
              </div>

              <Card>
                <CardHeader>
                  <Input
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Form Title"
                    className="text-2xl font-bold border-none p-0 h-auto"
                  />
                </CardHeader>
                <CardContent className="space-y-6">
                  {formQuestions.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Database className="h-12 w-12 mx-auto mb-4 opacity-20 text-muted-foreground" />
                      <p>No fields added yet. Select fields from the sidebar.</p>
                    </div>
                  ) : (
                    formQuestions.map((q, qIndex) => (
                      <Card key={qIndex} className="p-4">
                        <div className="space-y-4">
                          <div className="flex gap-2 items-start">
                            <div className="flex-1 space-y-2">
                              <Label className="text-xs text-muted-foreground">Question Label</Label>
                              <Input
                                value={q.label}
                                onChange={(e) => updateQuestion(qIndex, 'label', e.target.value)}
                                placeholder="Question label"
                              />
                              <p className="text-xs text-muted-foreground">
                                Field: {q.originalName} ({q.type})
                              </p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => removeQuestion(qIndex)}>
                              <Trash2 className="h-4 w-4 text-foreground" />
                            </Button>
                          </div>

                          <div className="flex items-center gap-2">
                            <Switch
                              checked={q.required}
                              onCheckedChange={(checked) => updateQuestion(qIndex, 'required', checked)}
                            />
                            <Label className="text-sm">Required field</Label>
                          </div>

                          <div className="border-t border-border pt-4">
                            <div className="flex items-center justify-between mb-2">
                              <Label className="text-sm font-semibold flex items-center gap-2">
                                <Settings className="h-4 w-4 text-foreground" />
                                Conditional Logic
                              </Label>
                              <Button size="sm" variant="outline" onClick={() => addCondition(qIndex)}>
                                Add Condition
                              </Button>
                            </div>

                            {q.conditionalRules.conditions.length > 0 && (
                              <div className="space-y-3 mt-3">
                                {q.conditionalRules.conditions.length > 1 && (
                                  <Select value={q.conditionalRules.logic} onValueChange={(val) => updateConditionalLogic(qIndex, val)}>
                                    <SelectTrigger className="w-32">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="AND">AND</SelectItem>
                                      <SelectItem value="OR">OR</SelectItem>
                                    </SelectContent>
                                  </Select>
                                )}

                                {q.conditionalRules.conditions.map((cond, cIndex) => (
                                  <div key={cIndex} className="flex gap-2 items-center bg-muted/30 p-3 rounded">
                                    <Select 
                                      value={cond.questionKey} 
                                      onValueChange={(val) => updateCondition(qIndex, cIndex, 'questionKey', val)}
                                    >
                                      <SelectTrigger className="flex-1">
                                        <SelectValue placeholder="Select question" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {formQuestions.filter((_, i) => i < qIndex).map(q => (
                                          <SelectItem key={q.questionKey} value={q.questionKey}>{q.label}</SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>

                                    <Select 
                                      value={cond.operator} 
                                      onValueChange={(val) => updateCondition(qIndex, cIndex, 'operator', val)}
                                    >
                                      <SelectTrigger className="w-32">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="equals">Equals</SelectItem>
                                        <SelectItem value="notEquals">Not Equals</SelectItem>
                                        <SelectItem value="contains">Contains</SelectItem>
                                      </SelectContent>
                                    </Select>

                                    <Input
                                      value={cond.value}
                                      onChange={(e) => updateCondition(qIndex, cIndex, 'value', e.target.value)}
                                      placeholder="Value"
                                      className="flex-1"
                                    />

                                    <Button variant="ghost" size="sm" onClick={() => removeCondition(qIndex, cIndex)}>
                                      <X className="h-4 w-4 text-foreground" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {step === 2 && previewMode && (
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-foreground">Form Preview</h2>
              <Button variant="outline" onClick={() => { setPreviewMode(false); setPreviewAnswers({}); }}>
                Close Preview
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>{formTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {formQuestions.map(q => {
                  if (!shouldShowQuestion(q.conditionalRules, previewAnswers)) return null;
                  
                  return (
                    <div key={q.questionKey} className="space-y-2">
                      <Label>
                        {q.label}
                        {q.required && <span className="text-destructive ml-1">*</span>}
                      </Label>
                      
                      {q.type === 'singleLineText' && (
                        <Input 
                          value={previewAnswers[q.questionKey] || ''}
                          onChange={e => setPreviewAnswers(prev => ({ ...prev, [q.questionKey]: e.target.value }))}
                        />
                      )}

                      {q.type === 'multilineText' && (
                        <Textarea 
                          value={previewAnswers[q.questionKey] || ''}
                          onChange={e => setPreviewAnswers(prev => ({ ...prev, [q.questionKey]: e.target.value }))}
                        />
                      )}

                      {q.type === 'singleSelect' && (
                        <Select onValueChange={val => setPreviewAnswers(prev => ({ ...prev, [q.questionKey]: val }))}>
                          <SelectTrigger><SelectValue placeholder="Select an option" /></SelectTrigger>
                          <SelectContent>
                            {q.options.map(opt => (
                              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}

                      {q.type === 'multipleSelects' && (
                        <div className="border border-border p-3 rounded space-y-2">
                          {q.options.map(opt => (
                            <label key={opt.value} className="flex items-center gap-2">
                              <input type="checkbox" className="accent-primary" />
                              <span className="text-sm">{opt.label}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
