import { AppShell } from "@/components/layout/AppShell";
import { RiskPolicyCard } from "@/components/proofalpha/RiskPolicyCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { conservativePolicy } from "@/lib/mock/demo-data";

const fields = [
  ["Max high-risk token exposure", "10%"],
  ["Max leverage", "2x"],
  ["Minimum stablecoin reserve", "25%"],
  ["Max single trade size", "15%"],
  ["Max drawdown allowed", "12%"],
];

export default function PolicyPage() {
  return (
    <AppShell>
      <section className="mx-auto max-w-6xl px-5 py-12 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Private policy</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-6xl">
            Private rules. Public proof.
          </h1>
          <p className="mt-5 text-lg leading-8 text-neutral-400">
            The exact limits are never written to public state. They are used locally to verify the
            AI action before a commitment is published.
          </p>
        </div>
        <Tabs defaultValue="owner">
          <TabsList>
            <TabsTrigger value="owner">Reveal to me</TabsTrigger>
            <TabsTrigger value="public">Public view</TabsTrigger>
          </TabsList>
          <TabsContent value="owner">
            <div className="grid gap-5 lg:grid-cols-[1fr_420px]">
              <Card>
                <CardHeader>
                  <CardTitle>Risk limits</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {fields.map(([label, value]) => (
                    <label key={label} className="block space-y-2">
                      <span className="flex items-center justify-between text-sm">
                        <span className="text-neutral-400">{label}</span>
                        <Badge variant="muted">Private</Badge>
                      </span>
                      <Input readOnly value={value} aria-label={label} />
                    </label>
                  ))}
                </CardContent>
              </Card>
              <RiskPolicyCard policy={conservativePolicy} />
            </div>
          </TabsContent>
          <TabsContent value="public">
            <RiskPolicyCard policy={conservativePolicy} reveal={false} />
          </TabsContent>
        </Tabs>
      </section>
    </AppShell>
  );
}
