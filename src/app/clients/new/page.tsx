import { ClientForm } from '@/components/clients/ClientForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewClientPage() {
  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Link
        href="/clients"
        className="flex items-center text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Clients
      </Link>
      <ClientForm />
    </div>
  );
}
