import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Plus, ExternalLink, Copy, FileText, BarChart3, Trash2 } from 'lucide-react';

export default function Dashboard() {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        const { data } = await api.get('/forms/my-forms');
        setForms(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchForms();
  }, []);

  const copyLink = (id) => {
    const url = `${window.location.origin}/form/${id}`;
    navigator.clipboard.writeText(url);
    alert('Link copied!');
  };

  const deleteForm = async (id) => {
    if (!confirm('Delete this form and all responses?')) return;
    
    try {
      await api.delete(`/forms/${id}`);
      setForms(forms.filter(f => f._id !== id));
    } catch (error) {
      alert('Failed to delete form');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-foreground">My Forms</h1>
          <Link to="/create">
            <Button><Plus className="mr-2 h-4 w-4" /> Create New Form</Button>
          </Link>
        </div>

        {loading ? (
          <div className="text-center">Loading...</div>
        ) : forms.length === 0 ? (
          <Card className="border-dashed border-2 bg-muted/30">
            <CardContent className="flex flex-col items-center justify-center h-64 text-muted-foreground">
              <FileText className="h-10 w-10 mb-4 opacity-20 text-muted-foreground" />
              <p>You have not created any forms yet.</p>
              <Link to="/create" className="text-primary mt-2 hover:underline">Create your first form</Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {forms.map((form) => (
              <Card key={form._id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="truncate">{form.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-muted-foreground">{form.questions.length} Questions</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Created: {new Date(form.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
                <CardFooter className="flex flex-col gap-2 border-t border-border pt-4">
                  <div className="flex gap-2 w-full">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => copyLink(form._id)}>
                      <Copy className="mr-2 h-3 w-3" /> Copy
                    </Button>
                    <Link to={`/forms/${form._id}/responses`} className="flex-1">
                      <Button size="sm" variant="outline" className="w-full">
                        <BarChart3 className="mr-2 h-3 w-3" /> Responses
                      </Button>
                    </Link>
                    <Link to={`/form/${form._id}`} target="_blank" className="flex-1">
                      <Button size="sm" className="w-full">
                        <ExternalLink className="mr-2 h-3 w-3" /> View
                      </Button>
                    </Link>
                  </div>
                  <Button variant="destructive" size="sm" className="w-full" onClick={() => deleteForm(form._id)}>
                    <Trash2 className="mr-2 h-3 w-3" /> Delete Form
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}