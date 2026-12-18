import { Activity, Thermometer } from 'lucide-react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function formatTick(dateValue) {
  const date = new Date(dateValue)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export default function CheckInTrends({ checkIns }) {
  const chartData = [...checkIns]
    .filter((checkIn) => checkIn.date && !Number.isNaN(new Date(checkIn.date).getTime()))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((checkIn) => ({
      date: checkIn.date,
      painLevel: Number(checkIn.painLevel),
      temperature: Number(checkIn.temperature),
    }))

  return (
    <section className="trends-section" aria-labelledby="trends-heading">
      <div className="trends-heading">
        <div>
          <span className="dashboard-kicker">YOUR CHECK-IN DATA</span>
          <h2 id="trends-heading">Trends over time</h2>
          <p>Review recorded values over time. These charts are for tracking only.</p>
        </div>
      </div>
      {chartData.length === 0 ? (
        <div className="history-empty">Add check-ins with dates to see your trends.</div>
      ) : (
        <div className="trend-charts">
          <article className="trend-card">
            <div className="trend-card-title">
              <span className="trend-icon pain-icon"><Activity size={17} /></span>
              <div><h3>Pain level</h3><p>Scale of 1–10</p></div>
            </div>
            <div className="trend-chart" role="img" aria-label="Pain level trend chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 3 }}>
                  <CartesianGrid stroke="#e9efef" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={formatTick} tick={{ fill: '#81929c', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[1, 10]} ticks={[1, 3, 5, 7, 10]} tick={{ fill: '#81929c', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleString()} formatter={(value) => [`${value}/10`, 'Pain']} />
                  <Legend />
                  <Line type="monotone" dataKey="painLevel" name="Pain" stroke="#168f88" strokeWidth={2.5} dot={{ r: 3, fill: '#168f88' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="trend-card">
            <div className="trend-card-title">
              <span className="trend-icon temperature-icon"><Thermometer size={17} /></span>
              <div><h3>Temperature</h3><p>Degrees Celsius</p></div>
            </div>
            <div className="trend-chart" role="img" aria-label="Temperature trend chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 3 }}>
                  <CartesianGrid stroke="#e9efef" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={formatTick} tick={{ fill: '#81929c', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fill: '#81929c', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleString()} formatter={(value) => [`${value} °C`, 'Temperature']} />
                  <Legend />
                  <Line type="monotone" dataKey="temperature" name="Temperature" stroke="#e39a53" strokeWidth={2.5} dot={{ r: 3, fill: '#e39a53' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </article>
        </div>
      )}
    </section>
  )
}
