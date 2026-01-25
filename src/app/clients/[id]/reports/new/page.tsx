'use client';

import { useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * This page now redirects to the client page where reports are generated
 * directly using AI analysis (Claude Opus 4.5 with extended thinking).
 * 
 * The old form-based approach has been replaced with a more streamlined
 * AI-first workflow that analyzes client documents and generates
 * appropriate recommendations automatically.
 */
export default function NewReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: clientId } = use(params);
  const router = useRouter();

  useEffect(() => {
    // Redirect to client page with reports tab
    router.replace(`/clients/${clientId}?tab=reports`);
  }, [clientId, router]);

  return (
    <div className="container mx-auto py-8 flex flex-col items-center justify-center min-h-[50vh]">
      <Loader2 className="h-8 w-8 animate-spin mb-4" />
      <p className="text-muted-foreground">Redirecting to client page...</p>
      <p className="text-sm text-muted-foreground mt-2">
        Reports are now generated directly using AI analysis.
      </p>
    </div>
  );
}
