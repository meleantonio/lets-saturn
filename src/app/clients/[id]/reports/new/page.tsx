'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Loader2, FileText, AlertCircle } from 'lucide-react';

interface Client {
  id: string;
  name: string;
  profile: string | null;
  documents: Array<{
    id: string;
    filename: string;
    isParsed: boolean;
  }>;
}

export default function NewReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: clientId } = use(params);
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    adviserName: 'David Thompson',
    firmName: 'Financial Planning Ltd',
    fcaNumber: '123456',
    meetingDate: new Date().toISOString().split('T')[0],
    productType: 'SIPP',
    provider: 'Transact',
    amount: '100000',
    investmentStrategy: 'Vanguard LifeStrategy 60% Equity',
    riskLevel: 'Balanced',
    platformCharge: '0.15',
    fundCharge: '0.22',
    adviserCharge: '1.00',
  });

  useEffect(() => {
    fetchClient();
  }, [clientId]);

  const fetchClient = async () => {
    try {
      const response = await fetch(`/api/clients/${clientId}`);
      const result = await response.json();
      if (result.success) {
        setClient(result.data);
        setFormData((prev) => ({
          ...prev,
          title: `Suitability Report - ${result.data.name}`,
        }));
      }
    } catch (error) {
      console.error('Error fetching client:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          title: formData.title,
          recommendation: {
            productType: formData.productType,
            provider: formData.provider,
            amount: parseFloat(formData.amount) || 0,
            investmentStrategy: formData.investmentStrategy,
            riskLevel: formData.riskLevel,
            charges: {
              platform: parseFloat(formData.platformCharge) || 0,
              fund: parseFloat(formData.fundCharge) || 0,
              adviser: parseFloat(formData.adviserCharge) || 0,
              total:
                (parseFloat(formData.platformCharge) || 0) +
                (parseFloat(formData.fundCharge) || 0) +
                (parseFloat(formData.adviserCharge) || 0),
            },
          },
          adviserName: formData.adviserName,
          firmName: formData.firmName,
          fcaNumber: formData.fcaNumber,
          meetingDate: formData.meetingDate,
        }),
      });

      const result = await response.json();

      if (result.success) {
        router.push(`/clients/${clientId}/reports/${result.data.id}`);
      } else {
        setError(result.error || 'Failed to generate report');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!client) {
    return (
      <div className="container mx-auto py-8 text-center">
        <p>Client not found</p>
      </div>
    );
  }

  const parsedDocs = client.documents.filter((d) => d.isParsed);
  const hasProfile = client.profile && client.profile !== '{}';

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <Link
        href={`/clients/${clientId}`}
        className="flex items-center text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to {client.name}
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6" />
          Generate Suitability Report
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate an AI-powered suitability report for {client.name}
        </p>
      </div>

      {!hasProfile && (
        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No parsed client data found. Upload and parse documents first for better report quality.
            {parsedDocs.length === 0 && (
              <Link
                href={`/clients/${clientId}/documents/upload`}
                className="block mt-2 text-primary hover:underline"
              >
                Upload documents
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Report Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="title">Report Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="adviserName">Adviser Name</Label>
                <Input
                  id="adviserName"
                  value={formData.adviserName}
                  onChange={(e) => setFormData({ ...formData, adviserName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="firmName">Firm Name</Label>
                <Input
                  id="firmName"
                  value={formData.firmName}
                  onChange={(e) => setFormData({ ...formData, firmName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="fcaNumber">FCA Number</Label>
                <Input
                  id="fcaNumber"
                  value={formData.fcaNumber}
                  onChange={(e) => setFormData({ ...formData, fcaNumber: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="meetingDate">Meeting Date</Label>
                <Input
                  id="meetingDate"
                  type="date"
                  value={formData.meetingDate}
                  onChange={(e) => setFormData({ ...formData, meetingDate: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recommendation Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="productType">Product Type</Label>
                <Input
                  id="productType"
                  value={formData.productType}
                  onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
                  placeholder="e.g., SIPP, ISA, Pension"
                />
              </div>
              <div>
                <Label htmlFor="provider">Provider</Label>
                <Input
                  id="provider"
                  value={formData.provider}
                  onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                  placeholder="e.g., Transact, AJ Bell"
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount (£)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="riskLevel">Risk Level</Label>
                <Input
                  id="riskLevel"
                  value={formData.riskLevel}
                  onChange={(e) => setFormData({ ...formData, riskLevel: e.target.value })}
                  placeholder="e.g., Balanced, Cautious"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="investmentStrategy">Investment Strategy</Label>
                <Input
                  id="investmentStrategy"
                  value={formData.investmentStrategy}
                  onChange={(e) => setFormData({ ...formData, investmentStrategy: e.target.value })}
                  placeholder="e.g., Vanguard LifeStrategy 60%"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Charges (%)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="platformCharge">Platform</Label>
                <Input
                  id="platformCharge"
                  type="number"
                  step="0.01"
                  value={formData.platformCharge}
                  onChange={(e) => setFormData({ ...formData, platformCharge: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="fundCharge">Fund (OCF)</Label>
                <Input
                  id="fundCharge"
                  type="number"
                  step="0.01"
                  value={formData.fundCharge}
                  onChange={(e) => setFormData({ ...formData, fundCharge: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="adviserCharge">Adviser</Label>
                <Input
                  id="adviserCharge"
                  type="number"
                  step="0.01"
                  value={formData.adviserCharge}
                  onChange={(e) => setFormData({ ...formData, adviserCharge: e.target.value })}
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Total:{' '}
              {(
                (parseFloat(formData.platformCharge) || 0) +
                (parseFloat(formData.fundCharge) || 0) +
                (parseFloat(formData.adviserCharge) || 0)
              ).toFixed(2)}
              %
            </p>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button onClick={handleGenerate} disabled={generating} className="flex-1">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </>
            )}
          </Button>
          <Button variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
