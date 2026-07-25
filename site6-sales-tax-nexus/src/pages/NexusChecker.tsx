import { useMemo, useState } from 'react'
import { NEXUS_STATES, NO_SALES_TAX_STATES, nexusStatus } from '@/data/nexus'
import type { NexusStatus } from '@/data/nexus'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, CheckCircle2, AlertCircle, Globe } from 'lucide-react'

const fmt$ = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export default function NexusChecker() {
  const [sales, setSales] = useState<Record<string, string>>({})
  const [marketplace, setMarketplace] = useState('yes')

  const set = (code: string, v: string) => setSales((s) => ({ ...s, [code]: v }))

  const results = useMemo(() => {
    return NEXUS_STATES.map((s) => {
      const amount = parseFloat(sales[s.code] || '0') || 0
      const effective = marketplace === 'yes' ? amount * 0.5 : amount
      const status: NexusStatus = amount <= 0 ? 'safe' : nexusStatus(effective, s)
      return { state: s, amount, effective, status }
    })
  }, [sales, marketplace])

  const nexusList = results.filter((r) => r.status === 'nexus')
  const approaching = results.filter((r) => r.status === 'approaching')
  const estAnnualTax = nexusList.reduce((sum, r) => sum + r.amount * (r.state.stateRate + r.state.avgLocalRate), 0)

  const icon = (s: NexusStatus) =>
    s === 'nexus' ? <AlertTriangle className="h-4 w-4 text-red-600" /> :
    s === 'approaching' ? <AlertCircle className="h-4 w-4 text-amber-500" /> :
    <CheckCircle2 className="h-4 w-4 text-emerald-600" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Economic Nexus Checker</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Enter your trailing-12-month sales into each state. The checker flags where you've crossed the economic
          nexus threshold (and must register and collect), where you're approaching it, and estimates your annual
          collection obligation.
        </p>
      </div>

      <Card className="border-blue-600/40">
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-3">
            <Globe className="h-5 w-5 text-blue-600" />
            Nexus summary
            <Badge variant={nexusList.length ? 'destructive' : 'secondary'}>
              {nexusList.length} state{nexusList.length === 1 ? '' : 's'} with nexus
            </Badge>
            {approaching.length > 0 && <Badge variant="outline">{approaching.length} approaching</Badge>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Label>Roughly half your sales are through marketplaces (Amazon, Etsy, Walmart)?</Label>
            <select
              className="rounded-md border bg-background px-2 py-1.5 text-sm"
              value={marketplace}
              onChange={(e) => setMarketplace(e.target.value)}
            >
              <option value="yes">Yes — marketplaces collect for those</option>
              <option value="no">No — mostly my own store/site</option>
            </select>
          </div>
          {nexusList.length > 0 ? (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm dark:border-red-900 dark:bg-red-950/40">
              <strong>You likely have collection obligations in:</strong>{' '}
              {nexusList.map((r) => r.state.name).join(', ')}. Estimated annual tax to collect/remit:{' '}
              <strong>{fmt$(estAnnualTax)}</strong> (at average combined rates). Register with each state's DOR before
              collecting — never collect without a permit.
            </div>
          ) : (
            <div className="rounded-md border bg-muted/40 p-3 text-sm">
              No nexus triggered yet. Enter your per-state sales below to check.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sales by state (trailing 12 months)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(({ state: s, status }) => (
              <div key={s.code} className="flex items-center gap-2 rounded-md border p-2">
                <div className="w-6">{icon(status)}</div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{s.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Threshold {fmt$(s.threshold)}
                    {s.transThreshold ? ` or ${s.transThreshold} transactions` : ''}
                  </div>
                </div>
                <Input
                  className="w-28"
                  type="number"
                  min="0"
                  placeholder="$0"
                  value={sales[s.code] ?? ''}
                  onChange={(e) => set(s.code, e.target.value)}
                />
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            {NO_SALES_TAX_STATES.join(', ')} have no statewide sales tax (Alaska has local taxes). Thresholds are annual
            gross sales into the state; most states measure trailing 12 months or calendar year — check each DOR.
            Marketplace-facilitated sales are usually excluded from your own threshold because the marketplace collects.
            Thresholds change — verify current figures before registering.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
