'use client';

import { use } from 'react';
import Link from 'next/link';
import { DocumentUpload } from '@/components/documents/DocumentUpload';
import { ArrowLeft } from 'lucide-react';

export default function DocumentUploadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <Link
        href={`/clients/${id}`}
        className="flex items-center text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Client
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Upload Documents</h1>
        <p className="text-muted-foreground mt-1">
          Upload client documents for AI parsing and report generation
        </p>
      </div>

      <DocumentUpload clientId={id} />
    </div>
  );
}
