import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Database } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  return (
    <div className="h-screen w-full flex items-center justify-center bg-gradient-to-br from-background via-background to-muted">
      <Card className="w-[400px] shadow-lg">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Database className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">FormBridge</CardTitle>
          <CardDescription>Create dynamic forms connected to Airtable</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={login} className="w-full" size="lg">
            Continue with Airtable
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-4">
            Connect your Airtable account to get started
          </p>
        </CardContent>
      </Card>
    </div>
  );
}