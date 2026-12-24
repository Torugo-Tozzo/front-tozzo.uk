# Imagens da landing

Capturas do próprio painel, sem fotos de banco. Geradas com `bun run landing:shots`, que abre as telas reais sobre a massa canônica fictícia de `e2e/visual/data/canonical.ts`, com o estabelecimento "Casa Aurora" e a dona "Helena Prado", também fictícios. Nenhum dado de cliente aparece.

- `hero-{light,dark}.webp`: tela de pedidos inteira, com o menu.
- `<módulo>-{light,dark}.webp`: um cartão da tela, para telas a partir de 768 px.
- `<módulo>-mobile-{light,dark}.webp`: o mesmo cartão no tamanho de celular.

Rode de novo quando uma dessas telas mudar. O script não roda no build. Contra um build já servido, que é mais rápido: `VITE_API_URL=http://api.visual.test bun run build`, depois `bun run preview --port 5178` e `E2E_BASE_URL=http://localhost:5178 bun run landing:shots`.
