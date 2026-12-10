interface PlaceholderPageProps {
  title: string
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section>
      <h2>{title}</h2>
      <p>This section is under development.</p>
    </section>
  )
}

export default PlaceholderPage
