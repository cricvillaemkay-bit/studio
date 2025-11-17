'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { analyzeContent } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { AnalysisResults } from '@/components/analysis-results';
import { useToast } from '@/hooks/use-toast';

const initialState = {
  result: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto" size="lg">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        'Analyze Content'
      )}
    </Button>
  );
}

function AnalysisForm({ formRef, formAction }: { formRef: React.RefObject<HTMLFormElement>; formAction: (payload: FormData) => void; }) {
  return (
    <form ref={formRef} action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="text-content" className="text-base">Text to Analyze</Label>
        <Textarea
          id="text-content"
          name="text"
          placeholder="Paste the content here... (minimum 4 words)"
          rows={10}
          required
          className="bg-card-foreground/5 text-base"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="source-url" className="text-base">Source URL (Optional)</Label>
        <Input
          id="source-url"
          name="sourceUrl"
          type="url"
          placeholder="https://example.com/article"
          className="bg-card-foreground/5 text-base"
        />
      </div>
      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}


export function VeritasAIClient() {
  const [state, formAction] = useActionState(analyzeContent, initialState);
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  
  const { pending } = useFormStatus();

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Analysis Error',
        description: state.error,
      });
      setShowResults(false);
    }
    if (state.result) {
      setShowResults(true);
      formRef.current?.reset();
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [state, toast]);

  return (
    <div className="container mx-auto py-8 sm:py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <section className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold text-foreground">Unmasking Digital Deception</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Paste a news article, social media post, or any text to check for signs of misinformation and AI generation.
          </p>
        </section>

        <Card className="shadow-2xl shadow-primary/10">
          <CardHeader>
            <CardTitle>Content Analysis</CardTitle>
          </CardHeader>
          <CardContent>
             <AnalysisForm formRef={formRef} formAction={formAction} />
          </CardContent>
        </Card>

        <div ref={resultsRef} className="mt-6">
          {pending && !showResults && (
           <div className="pt-16 flex justify-center items-center flex-col gap-4 text-muted-foreground">
             <Loader2 className="h-12 w-12 animate-spin text-primary"/>
             <p className="text-lg font-medium">Performing deep analysis...</p>
             <p className="text-sm">This may take a moment.</p>
           </div>
        )}
        
          {showResults && state.result && (
            <AnalysisResults result={state.result} />
          )}
        </div>
      </div>
    </div>
  );
}
