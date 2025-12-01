import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { shouldShowQuestion } from '../lib/logicEngine';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ViewForm() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitterInfo, setSubmitterInfo] = useState({ name: '', email: '' });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

  useEffect(() => {
    axios.get(`${apiUrl}/forms/${id}`)
      .then(res => setForm(res.data))
      .catch(() => setError('Failed to load form. Please check the link.'));
  }, [id, apiUrl]);

  const handleChange = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleMultiSelect = (key, optionValue, isChecked) => {
    setAnswers(prev => {
        const current = prev[key] || [];
        if (isChecked) return { ...prev, [key]: [...current, optionValue] };
        return { ...prev, [key]: current.filter(item => item !== optionValue) };
    });
  };

  const handleFileUpload = async (key, files) => {
    if (files.length === 0) return;
    
    setUploading(true);
    const fileArray = Array.from(files);
    const uploadedFiles = [];

    for (const file of fileArray) {
      const reader = new FileReader();
      const base64Promise = new Promise((resolve) => {
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1];
          resolve({
            url: reader.result,
            filename: file.name,
            type: file.type,
            size: file.size
          });
        };
        reader.readAsDataURL(file);
      });
      
      const fileData = await base64Promise;
      uploadedFiles.push(fileData);
    }

    setAnswers(prev => ({ ...prev, [key]: uploadedFiles }));
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (uploading) {
      setError('Please wait for file upload to complete');
      return;
    }

    for (const question of form.questions) {
      if (!shouldShowQuestion(question.conditionalRules, answers)) continue;
      
      if (question.required) {
        const answer = answers[question.questionKey];
        const isEmpty = answer === undefined || 
                       answer === null || 
                       answer === '' || 
                       (Array.isArray(answer) && answer.length === 0);
        
        if (isEmpty) {
          setError(`Please fill in: ${question.label}`);
          const errorElement = document.getElementById(question.questionKey);
          if (errorElement) {
            errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }
      }
    }

    try {
      await axios.post(`${apiUrl}/submit/${id}`, { 
        answers,
        submitterName: submitterInfo.name || 'Anonymous',
        submitterEmail: submitterInfo.email || null
      });
      setSubmitted(true);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Submission failed';
      setError(errorMsg);
      
      if (err.response?.data?.fieldId) {
        const errorElement = document.getElementById(err.response.data.fieldId);
        if (errorElement) {
          errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  };

  if (submitted) return <div className="h-screen flex items-center justify-center bg-background text-foreground text-xl">Thank You! Your response is saved.</div>;
  if (!form) return <div className="p-8 text-center bg-background text-foreground">Loading Form...</div>;

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <Card className="max-w-xl mx-auto border-t-8 border-t-primary shadow-lg">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">{form.title}</CardTitle>
          <p className="text-sm text-muted-foreground mt-2">Fill out the form below</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-4 pb-6 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">Your Information</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="submitterName">
                    Your Name <span className="text-xs text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="submitterName"
                    type="text"
                    placeholder="Enter your name or leave blank for anonymous"
                    value={submitterInfo.name}
                    onChange={(e) => setSubmitterInfo(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="submitterEmail">
                    Your Email <span className="text-xs text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="submitterEmail"
                    type="email"
                    placeholder="your@email.com"
                    value={submitterInfo.email}
                    onChange={(e) => setSubmitterInfo(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            {form.questions.map(q => {
              if (!shouldShowQuestion(q.conditionalRules, answers)) return null;
              
              return (
                <div key={q.questionKey} id={q.questionKey} className="space-y-3">
                  <Label className="text-base">
                    {q.label}
                    {q.required && <span className="text-destructive ml-1">*</span>}
                  </Label>
                  
                  {q.type === 'multilineText' && (
                    <Textarea 
                      value={answers[q.questionKey] || ''}
                      onChange={e => handleChange(q.questionKey, e.target.value)} 
                      className="resize-none h-32"
                    />
                  )}

                  {q.type === 'singleSelect' && (
                     <Select onValueChange={val => handleChange(q.questionKey, val)}>
                       <SelectTrigger><SelectValue placeholder="Select an option" /></SelectTrigger>
                       <SelectContent>
                         {q.options && q.options.length > 0 ? (
                           q.options.map(opt => (
                             <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                           ))
                         ) : (
                           <SelectItem value="no-options" disabled>No options available</SelectItem>
                         )}
                       </SelectContent>
                     </Select>
                  )}

                  {q.type === 'multipleSelects' && (
                    <div className="grid gap-2 border border-border p-3 rounded-md bg-background">
                        {q.options && q.options.length > 0 ? (
                          q.options.map(opt => (
                              <label key={opt.value} className="flex items-center space-x-2 cursor-pointer">
                                  <input 
                                      type="checkbox" 
                                      className="accent-primary h-4 w-4"
                                      onChange={(e) => handleMultiSelect(q.questionKey, opt.value, e.target.checked)}
                                  />
                                  <span className="text-sm">{opt.label}</span>
                              </label>
                          ))
                        ) : (
                          <div className="text-xs text-muted-foreground">No options available</div>
                        )}
                    </div>
                  )}

                  {(q.type === 'singleLineText' || q.type === 'url') && (
                    <Input 
                      type="text" 
                      value={answers[q.questionKey] || ''}
                      onChange={e => handleChange(q.questionKey, e.target.value)} 
                    />
                  )}

                  {q.type === 'multipleAttachments' && (
                    <div className="space-y-2">
                      <Input 
                        type="file" 
                        multiple
                        onChange={e => handleFileUpload(q.questionKey, e.target.files)}
                        className="cursor-pointer"
                      />
                      {answers[q.questionKey] && answers[q.questionKey].length > 0 && (
                        <div className="text-xs text-muted-foreground">
                          {answers[q.questionKey].length} file(s) selected
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md border border-destructive/20">{error}</div>}
            
            <Button type="submit" size="lg" className="w-full font-semibold" disabled={uploading}>
              {uploading ? 'Uploading files...' : 'Submit Response'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}