import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { apiRequest } from '@/lib/queryClient';
import { Search, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface SEOAnalyzerProps {
  data: {
    title: string;
    description: string;
    content: string;
    keywords: string;
  };
}

export default function SEOAnalyzer({ data }: SEOAnalyzerProps) {
  const [result, setResult] = useState<any>(null);

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      return apiRequest('POST', '/api/admin/analyze-seo', payload);
    },
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card className="mt-6 border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">SEO Analiz Aracı</CardTitle>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => mutation.mutate(data)}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              'Şimdi Analiz Et'
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {result ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-medium">
                <span>SEO Skoru</span>
                <span>%{result.score}</span>
              </div>
              <Progress value={result.score} className={`h-2 ${getScoreColor(result.score)}`} />
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold">İyileştirme Önerileri:</h4>
              <ul className="space-y-1">
                {result.tips.length > 0 ? (
                  result.tips.map((tip: string, i: number) => (
                    <li key={i} className="text-xs flex items-start gap-2 text-muted-foreground">
                      <AlertCircle className="h-3 w-3 text-yellow-500 mt-0.5 shrink-0" />
                      {tip}
                    </li>
                  ))
                ) : (
                  <li className="text-xs flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    Harika! İçeriğiniz SEO kriterlerine uygun.
                  </li>
                )}
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">
            Analiz yapmak için butona tıklayın. Başlık, açıklama ve içerik kontrol edilecektir.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
