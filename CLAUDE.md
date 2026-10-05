# Rolist Marketplace — Claude Code Guidelines

## Princípios do Projeto

- **Sempre commitar e fazer push após qualquer mudança de código** — não deixar código local sem sincronizar.
- **Mobile-first**: todo layout deve funcionar bem em celular (< 720px) antes de pensar em desktop.
- **PWA**: o projeto é um Progressive Web App instalável — sempre testar se o service worker não quebra.
- **Performance**: bundle está em ~507KB (alerta do Vite) — refactor grande precisa considerar code-splitting.

## Stack

**Frontend:**
- React 18 + TypeScript
- Vite (build) + Framer Motion (animações)
- TailwindCSS + CSS puro (App.css é o monolítico, mobile.css são media queries)
- Vite PWA Plugin (instalável como app)

**Backend:**
- Node.js + Express (TypeScript)
- PostgreSQL (database.ts handles connections)
- Google OAuth 2.0 (googleAuthController.ts)
- Cloudinary (foto dos anúncios)

## Skills a Usar

### Web Design Guidelines
Sempre usar antes de trabalhar com UI/formulários. Verifica acessibilidade, contrast, tamanho de fonte etc.

### Image to Code
Se o usuário pedir "muda o visual de [seção]" ou passar screenshot, usar isso pra gerar o design primeiro, depois implementar.

### Design Taste / High-End Visual Design
Quando refatorar UI ou criar página nova, usar pra garantir que não fica genérico/templated.

## Design System (redesign claro, paleta da logo)

- Direção: claro e editorial; sem "cara de IA" (sem glows, gradientes de texto, shaders, bordas animadas, emojis).
- Cores só da logo: azul `--accent` (#0a5fe0), verde `--green` (#2a9d16) como apoio e navy `--text` (#0a1630). Neutros frios (`--bg`, `--surface`, `--line`). Tokens em `:root` e `body.theme-dark` no topo de App.css; nunca usar cor fixa nova.
- Fontes: Outfit (títulos, `--font-display`) e Geist (texto, `--font-body`); preços com `tabular-nums`.
- Ícones: sempre `components/Ic.jsx` (lucide, traço 1.75). Não usar emoji na interface.
- Botões: primário azul sólido, secundário com borda; sem animação de borda/sheen.
- Logo transparente: `public/rolist-logo.png` (o .jpeg antigo tinha xadrez gravado).

## Padrões de Código

### Estrutura de Commit
```
feat: descrição curta
ou
fix: descrição curta
ou
refactor: descrição curta

Corpo (explicar o POR QUÊ, não o O QUÊ):
- Ponto 1 do que mudou
- Ponto 2 do que mudou

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

### Regra de Mobile
Toda mudança de layout **precisa** passar em:
- `@media (max-width: 720px)` — quebra em 2 colunas ou menos
- `@media (hover: none)` — controles aparentes por toque, não :hover
- `@media (max-width: 480px)` — topbar reflow, fonte mínima 16px em input (Safari)

### CSS
- Classes descritivas (`.product-card`, `.listing-form`, etc)
- CSS variables: `var(--text)`, `var(--accent)`, `var(--line)`, `var(--muted)`
- Mobile-first: escrever base, depois `@media (min-width: X)` pra tablet/desktop
- Nunca deixar estilos hover/focus sem acessibilidade

### React/TypeScript
- Sem comments desnecessários — código bem nomeado se explica
- Handlers de evento com `handle` prefix: `handleListingPhotos`, `handleSubmit`
- Estado não persiste entre páginas — reset no `setPage()`
- Fotos: validar tamanho (500×500px mínimo) antes de upload

## Recursos Importantes

**Backend (src/):**
- `controllers/googleAuthController.ts` — OAuth flow, redireciona com token na URL (hash ou query)
- `services/geminiService.ts` — AI analysis (não usar pra foto, só texto)
- `repositories/` — queries direto no PostgreSQL

**Frontend:**
- `App.jsx` — monolítico (sim, é grande), toda lógica e renderização aqui
- `components/ImageCarousel.jsx` — carrossel de fotos, funciona com `images` array
- `mobile.css` — overrides pra telas pequenas
- `contexts/AuthContext.tsx` — token, login state, logout

## Checklist Pré-Commit

- [ ] Build passou (`npm run build`)
- [ ] Sem erros TypeScript (`tsc`)
- [ ] Mobile testado (F12 → responsive mode, < 720px)
- [ ] Se mudou foto/upload: validação de tamanho mantida
- [ ] Se mudou formulário: inputs com `font-size: 16px` no mobile
- [ ] Se mudou conversas/detalhe: layout não quebra em celular
- [ ] Commit com mensagem descritiva
- [ ] `git push` logo após commit

## Conhecimento Anterior Resolvido

✓ **Bug 1:** Login Google não funcionava — backend mandava token na URL (query + hash), front só lia hash. **Fixado: 47abead.**

✓ **Bug 2:** Carrossel não trocava imagem — CSS deletado por acidente do App.css. **Restaurado: 47abead.**

✓ **Bug 3:** Tela de boas-vindas sumiu — componente WelcomeScreen removido. **Restaurado: 47abead.**

✓ **Filtro alfabético:** Categorias agora em ordem A-Z (Todos fixo no topo). **Fixado: 50fa29d.**

✓ **Mobile:** Câmera integrada, layout mobile melhorado, inputs com 16px. **Fixado: ac11715.**
