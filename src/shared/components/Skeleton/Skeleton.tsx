import styles from './Skeleton.module.css'

interface SkeletonProps {
  count?: number
}

// Placeholder boxes shown while the first page of photos is loading
// (wireframe-spec.md: skeletons, not a spinner — matches the grid shape so
// there's no layout jump once real photos arrive).
export function Skeleton({ count = 12 }: SkeletonProps) {
  return (
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.box} />
      ))}
    </div>
  )
}
