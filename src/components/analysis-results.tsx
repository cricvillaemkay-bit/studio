'use client';

import { useState } from 'react';
import { type AnalysisResult } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ThumbsDown, CheckCircle2, ShieldAlert, Bot, AlertTriangle, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

type Classification = 'Real' | 'Fake/Misinformation' | 'AI-Generated';

const classificationConfig: Record<Classification, { icon: React.ElementType; color: string; badgeVariant: "default" | "secondary" | "destructive" | "outline" ; headerClass: string;}> = {
  'Real': {
    icon: CheckCircle2,
    color: 'text-chart-2',
    badgeVariant: 'secondary',
    headerClass: 'bg-chart-2/10 border-chart-2/20'
  },
  'Fake/Misinformation': {
    icon: ShieldAlert,
    color: 'text-destructive',
    badgeVariant: 'destructive',
    headerClass: 'bg-destructive/10 border-destructive/20'
  },
  'AI-Generated': {
    icon: Bot,
    color: 'text-primary',
    badgeVariant: 'default',
    headerClass: 'bg-primary/10 border-primary/20'
  }
};

const getFactCheckVariant = (rating: string): "secondary" | "destructive" => {
    const lowerRating = rating.toLowerCase();
    const falseyTerms = ['false', 'unsupported', 'misleading', 'pants on fire', 'mostly false'];
    if (falseyTerms.some(term => lowerRating.includes(term))) {
        return 'destructive';
    }
    return 'secondary';
}

export function AnalysisResults({ result }: { result: AnalysisResult }) {
  const [feedback, setFeedback] = useState<'good' | 'bad' | null>(null);

  const { classification, sourceReputation, factChecking } = result;
  const classificationType = classification.classification as Classification;
  const config = classificationConfig[classificationType] || { icon: AlertTriangle, color: 'text-accent', badgeVariant: 'secondary', headerClass: 'bg-accent/10 border-accent/20' };
  const Icon = config.icon;

  const confidencePercentage = Math.round(classification.confidenceScore * 100);

  return (
    <div className="mt-8 space-y-6 animate-in fade-in-0 duration-500">
      <Card className="overflow-hidden shadow-lg">
        <CardHeader className={cn("flex flex-row items-start gap-4 border-b", config.headerClass)}>
          <Icon className={cn("h-10 w-10 mt-1 shrink-0", config.color)} />
          <div className="flex-1">
            <Badge variant={config.badgeVariant}>{classificationType}</Badge>
            <CardTitle className="text-2xl mt-2">{classification.analysis}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="text-muted-foreground">Confidence Score</span>
              <span className={cn("font-bold", config.color)}>{confidencePercentage}%</span>
            </div>
            <Progress value={confidencePercentage} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {sourceReputation && (
          <Card>
            <CardHeader>
              <CardTitle>Source Reputation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                 <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-muted-foreground">Reputation Score</span>
                    <span className="font-bold text-primary">{Math.round(sourceReputation.reputationScore * 100)}%</span>
                  </div>
                <Progress value={sourceReputation.reputationScore * 100} />
              </div>
              <div>
                <h4 className="font-semibold mb-1">Assessment</h4>
                <p className="text-sm text-muted-foreground">{sourceReputation.reliabilityAssessment}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {factChecking && factChecking.length > 0 && (
          <Card className={cn(!sourceReputation && "md:col-span-2")}>
            <CardHeader>
              <CardTitle>Fact-Checking</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {factChecking.map((fact, index) => (
                  <AccordionItem value={`item-${index}`} key={index}>
                    <AccordionTrigger className="text-left">
                        <div className="flex items-start gap-3">
                            <Badge variant={getFactCheckVariant(fact.factCheckRating)} className="mt-1 whitespace-nowrap">{fact.factCheckRating}</Badge>
                            <span>{fact.claim}</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-3">
                      <p className="text-sm">{fact.explanation}</p>
                      <a href={fact.source} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">
                        Source <ExternalLink className="h-3 w-3" />
                      </a>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium">Was this analysis helpful?</p>
          {feedback ? (
             <p className="text-sm text-muted-foreground">Thank you for your feedback!</p>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setFeedback('good')}>
                <ThumbsUp className="h-4 w-4" />
                <span className="sr-only">Helpful</span>
              </Button>
              <Button variant="outline" size="icon" onClick={() => setFeedback('bad')}>
                <ThumbsDown className="h-4 w-4" />
                <span className="sr-only">Not helpful</span>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
