import { CHECKED_ON, SOURCES } from '../content/sources'

export default function Sources({ ids }: { ids: string[]; compact?: boolean }) {
  const list = ids.map((id) => ({ id, s: SOURCES[id] })).filter((x) => x.s)
  if (!list.length) return null
  return (
    <div className="sources">
      <span className="meta">{list.length > 1 ? 'Sources' : 'Source'} · checked {CHECKED_ON}</span>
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
