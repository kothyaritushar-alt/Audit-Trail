export default function Stamp({ text, sub, red = false }: { text: string; sub?: string; red?: boolean }) {
  return (
    <div className="stamp-wrap" role="status" aria-live="assertive">
      <div className={`stamp${red ? ' is-red' : ''}`}>
        {text}
        {sub && <small>{sub}</small>}
      </div>
    </div>
  )
}
