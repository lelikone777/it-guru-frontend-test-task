export function LoaderBar({ active }: { active: boolean }) {
  return (
    <div className={`loader-bar${active ? ' loader-bar--active' : ''}`}>
      <span />
    </div>
  )
}
