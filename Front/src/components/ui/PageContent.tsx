import { parseContent } from '@/lib/pages'

/** Rend le texte d'une page avec des éléments React : aucun HTML n'est jamais injecté. */
export function PageContent({ content }: { content: string }) {
  return (
    <div className="flex flex-col gap-4 text-sm leading-7 text-brand-muted md:text-base">
      {parseContent(content).map((block, index) => {
        if (block.type === 'heading') {
          return (
            <h2 key={index} className="mt-4 text-xl font-bold text-ink">
              {block.text}
            </h2>
          )
        }
        if (block.type === 'list') {
          return (
            <ul key={index} className="list-disc pl-5">
              {block.items.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )
        }
        return <p key={index}>{block.text}</p>
      })}
    </div>
  )
}
