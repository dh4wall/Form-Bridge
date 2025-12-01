import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowLeft, Download, Trash2, Filter } from 'lucide-react';

export default function ResponseList() {
  const { formId } = useParams();
  const [responses, setResponses] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleted, setShowDeleted] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [formRes, responsesRes] = await Promise.all([
          api.get(`/forms/${formId}`),
          api.get(`/submit/${formId}/responses`)
        ]);
        setForm(formRes.data);
        setResponses(responsesRes.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [formId]);

  const exportToJSON = () => {
    const dataStr = JSON.stringify(responses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${form?.title || 'form'}_responses.json`;
    link.click();
  };

  const exportToCSV = () => {
    if (responses.length === 0) return;

    const headers = ['Submitted By', 'Email', 'Submitted At', ...form.questions.map(q => q.label)];
    const csvRows = [headers.join(',')];

    const filteredResponses = showDeleted ? responses : responses.filter(r => !r.isDeletedInAirtable);

    filteredResponses.forEach(response => {
      const submitterName = response.submitterName || 'Anonymous';
      const submitterEmail = response.submitterEmail || 'N/A';
      const submittedAt = new Date(response.submittedAt).toLocaleString();
      
      const row = [
        `"${submitterName}"`,
        `"${submitterEmail}"`,
        `"${submittedAt}"`,
        ...form.questions.map(q => {
          const value = response.answers?.[q.questionKey] || '';
          return `"${String(value).replace(/"/g, '""')}"`;
        })
      ];
      csvRows.push(row.join(','));
    });

    const csvStr = csvRows.join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${form?.title || 'form'}_responses.csv`;
    link.click();
  };

  if (loading) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto p-8 text-center">Loading...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto p-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2 text-foreground" /> Back
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{form?.title}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {responses.filter(r => !r.isDeletedInAirtable).length} Active · {responses.filter(r => r.isDeletedInAirtable).length} Deleted
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowDeleted(!showDeleted)}>
              <Filter className="h-4 w-4 mr-2 text-foreground" /> {showDeleted ? 'Hide Deleted' : 'Show Deleted'}
            </Button>
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="h-4 w-4 mr-2 text-foreground" /> CSV
            </Button>
            <Button variant="outline" onClick={exportToJSON}>
              <Download className="h-4 w-4 mr-2 text-foreground" /> JSON
            </Button>
          </div>
        </div>

        {responses.length === 0 ? (
          <Card className="border-dashed border-2 bg-muted/30">
            <CardContent className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <p>No responses yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {responses
              .filter(r => showDeleted || !r.isDeletedInAirtable)
              .map((response, idx) => (
              <Card key={response._id} className={response.isDeletedInAirtable ? 'opacity-50 border-destructive' : ''}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base">
                        Response #{responses.length - idx}
                      </CardTitle>
                      <div className="text-xs text-muted-foreground mt-1">
                        Submitted by: <span className="font-medium">{response.submitterName || 'Anonymous'}</span>
                        {response.submitterEmail && <span className="ml-2">({response.submitterEmail})</span>}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(response.submittedAt).toLocaleString()}
                    </div>
                  </div>
                  {response.isDeletedInAirtable && (
                    <div className="flex items-center gap-2 text-xs text-destructive mt-2">
                      <Trash2 className="h-3 w-3" />
                      Deleted in Airtable
                    </div>
                  )}
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid gap-3">
                    {form.questions.map(q => {
                      const answer = response.answers?.[q.questionKey];
                      if (answer === undefined || answer === null || answer === '') return null;
                      
                      return (
                        <div key={q.questionKey} className="grid grid-cols-3 gap-4 text-sm">
                          <div className="font-medium text-muted-foreground">{q.label}</div>
                          <div className="col-span-2 text-foreground">
                            {Array.isArray(answer) ? answer.join(', ') : String(answer)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
