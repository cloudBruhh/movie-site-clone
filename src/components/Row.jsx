import TitleCard from './TitleCard'

function Row({ title, items, priorityFirst = false }) {
  if (!items || items.length === 0) return null

  return (
    <section className="mb-8 pl-4 sm:pl-8 lg:pl-12">
      <h2 className="mb-3 text-lg font-semibold text-white sm:text-xl">
        {title}
      </h2>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin sm:gap-3">
        {items.map((item, index) => (
          <TitleCard
            key={item.id}
            item={item}
            priority={priorityFirst && index === 0}
          />
        ))}
      </div>
    </section>
  )
}

export default Row
