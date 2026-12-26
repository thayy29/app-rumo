// Uma lista colada do bloco de notas vira um problema por linha, sem os marcadores.
export function linhasDeProblemas(texto: string): string[] {
  return texto
    .split(/\r?\n/)
    .map((l) =>
      l
        .replace(/^\s*(?:[-*•–]\s*)?(?:\[[ x]?\]\s*)?(?:\d{1,2}[.)]\s+)?/i, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 200),
    )
    .filter(Boolean);
}
