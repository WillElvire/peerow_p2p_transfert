import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney } from '../../lib/transactionStats.js'

const COLOR_SORTANT = '#4f46e5'
const COLOR_ENTRANT = '#818cf8'

function formatAxisTick(n) {
  if (n >= 1_000_000)
    return `${(n / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M`
  if (n >= 10_000)
    return `${(n / 1_000).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} k`
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(n)
}

function MergedTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload
  const items = payload.filter((p) => p.value > 0)
  if (items.length === 0) return null
  return (
    <div className="dash-chart-tooltip dash-chart-tooltip--merged">
      <span className="dash-chart-tooltip-devise">{row.devise}</span>
      {items.map((p) => (
        <span key={String(p.dataKey)} className="dash-chart-tooltip-row">
          <span className="dash-chart-tooltip-dot" style={{ background: p.color }} />
          {p.name}
          {' : '}
          <strong>{formatMoney(p.value, row.devise)}</strong>
        </span>
      ))}
    </div>
  )
}

/**
 * @param {{ data: { devise: string, sortant: number, entrant: number }[] }} props
 */
export default function VolumeMergedChart({ data }) {
  if (data.length === 0) return null

  return (
    <div className="dash-volume-block">
      <h3 className="dash-volume-block-title">
        Volumes sortant et entrant (par devise)
      </h3>
      <p className="dash-volume-block-hint">
        <strong>Sortant</strong> : montants envoyés (en attente, en traitement ou
        terminés), par devise source. <strong>Entrant (estim.)</strong> : montant
        converti enregistré à la création du transfert, par devise cible. Les
        devises ne sont pas converties entre elles sur le graphique.
      </p>
      <div
        className="dash-volume-chart-wrap dash-volume-chart-wrap--merged"
        role="img"
        aria-label="Volumes sortant et entrant par devise"
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 4, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" vertical={false} />
            <XAxis
              dataKey="devise"
              tick={{ fill: '#3730a3', fontSize: 12, fontWeight: 600 }}
              stroke="#c7d2fe"
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              tickFormatter={formatAxisTick}
              stroke="#c7d2fe"
            />
            <Tooltip
              content={<MergedTooltip />}
              cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }}
            />
            <Legend
              wrapperStyle={{ paddingTop: 8 }}
              formatter={(value) => <span style={{ color: '#334155', fontSize: 13 }}>{value}</span>}
            />
            <Bar
              dataKey="sortant"
              name="Sortant (actif)"
              fill={COLOR_SORTANT}
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
            <Bar
              dataKey="entrant"
              name="Entrant (estim.)"
              fill={COLOR_ENTRANT}
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
