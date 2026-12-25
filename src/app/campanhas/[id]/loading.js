// Aparece enquanto a página da campanha busca os dados. Repete o formato dos cards.
export default function Carregando() {
  return (
    <div role="status" className="grid gap-4 md:grid-cols-2">
      <span className="sr-only">Carregando</span>
      {[0, 1].map((i) => (
        <div key={i} aria-hidden="true" className="border border-black bg-wi-paper p-4">
          <div className="h-6 w-40 bg-wi-line" />
          {[0, 1, 2, 3, 4].map((j) => (
            <div key={j} className="mt-4 h-4 bg-wi-line/60" />
          ))}
        </div>
      ))}
    </div>
  );
}
