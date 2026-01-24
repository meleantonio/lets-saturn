'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CLIENT_STATUSES, ClientStatus } from '@/types';
import { FileText, Files, Calendar } from 'lucide-react';

interface ClientCardProps {
  client: {
    id: string;
    name: string;
    email: string | null;
    status: string;
    documentCount: number;
    reportCount: number;
    createdAt: string;
    updatedAt: string;
  };
}

export function ClientCard({ client }: ClientCardProps) {
  const status = CLIENT_STATUSES[client.status as ClientStatus] || CLIENT_STATUSES.data_gathering;

  return (
    <Link href={`/clients/${client.id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg font-semibold">{client.name}</CardTitle>
            <Badge className={status.color}>{status.label}</Badge>
          </div>
          {client.email && (
            <p className="text-sm text-muted-foreground">{client.email}</p>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Files className="h-4 w-4" />
              <span>{client.documentCount} docs</span>
            </div>
            <div className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              <span>{client.reportCount} reports</span>
            </div>
            <div className="flex items-center gap-1 ml-auto">
              <Calendar className="h-4 w-4" />
              <span>{new Date(client.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
