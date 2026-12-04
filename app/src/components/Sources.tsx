import { CHECKED_ON, SOURCES } from '../content/sources'

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
const dayNum = (d: string) => { const [day, mon, yr] = d.split(' '); return Number(yr) * 10000 + (MONTHS.indexOf(mon.toLowerCase()) + 1) * 100 + Number(day) }
const latest = (dates: string[]) => dates.reduce((a, b) => (dayNum(b) > dayNum(a) ? b : a))

export default function Sources({ ids }: { ids: string[]; compact?: boolean }) {
  const list = ids.map((id) => ({ id, s: SOURCES[id] })).filter((x) => x.s)
  if (!list.length) return null
  return (
    <div className="sources">
      <span className="meta">{list.length > 1 ? 'Sources' : 'Source'} · checked {latest(list.map(({ s }) => s.checked ?? CHECKED_ON))}</span>
      <ul>
        {list.map(({ id, s }) => (
          <li key={id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>
            <span className="mute">, {s.publisher}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
