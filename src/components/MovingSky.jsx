const stars = Array.from({ length: 72 }, (_, id) => ({
  id,
  left: `${(id * 47 + 13) % 100}%`,
  top: `${(id * 61 + 23) % 100}%`,
  size: id % 12 === 0 ? 4 : id % 4 === 0 ? 2 : 1,
  delay: `${-((id * 13) % 50) / 10}s`,
  sparkle: id % 12 === 0,
}))

export default function MovingSky() {
  return (
    <div className="dreamly-sky" aria-hidden="true">
      {stars.map((star) => (
        <span
          key={star.id}
          className={`dreamly-star${star.sparkle ? ' dreamly-star--sparkle' : ''}`}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  )
}
