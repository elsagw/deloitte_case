import styles from './Skeleton.module.css'

interface SkeletonProps {
  count?: number
}

/** Shown while the first page loads. Same shape as the grid, so nothing jumps when photos arrive. */
export function Skeleton({ count = 12 }: SkeletonProps) {
  return (
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.box} />
      ))}
    </div>
  )
}
