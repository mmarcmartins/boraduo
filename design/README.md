# Boraduo Design (OpenPencil)

## Arquivos

- [`boraduo.fig`](./boraduo.fig): Arquivo principal de trabalho para o **OpenPencil** (formato nativo `.fig`, compatível com `OpenPencil.app`, `@open-pencil/cli` e `openpencil-mcp-http`). Contém **7 abas organizadas por fluxo**, com **20 telas Desktop (`1920x1080`) e suas 20 versões Mobile (`390w`) posicionadas lado a lado em todos os fluxos**, diagramas visuais completos, header fixo (com Pílula Composta `(T) 0 tokens | Comprar`), seletor `PT-BR / EN`, Stripe Hosted Checkout + Modal Webhook, cobertura completa de falhas (perda de conexão na sala, offline, 404, 500, erro pontual, sessão expirada), `Termos de uso` e 100% da paleta original (`Faithful: yes`, `20` cores, `0` cores externas).
- [`backup/boraduo.original.fig`](./backup/boraduo.original.fig): Backup íntegro do arquivo `.fig` original exportado do Figma (não editar).

## Estrutura de Abas (Páginas) em `boraduo.fig`

### 1. `Original (Figma)` (`0:1` — preservada intacta)
Telas legadas originais do Figma (`51:447`, `134:276`, `19:944`, `2011:382`, `2139:412`).

### 2. `00 · Mapa de Fluxos` (2 diagramas visuais)
- `Diagrama 01 — Entrada, Onboarding, Erros e Busca (Omegle)`
- `Diagrama 02 — Sala, Match, Bloqueio (Redirecionamento), Stripe e Erros Globais`

### 3. `01 · Auth, Onboarding & Erros` (6 pares Desktop + Mobile lado a lado)
1. `MVP 01 — Home Deslogada` + `Mobile 01 — Home Deslogada`
2. `FLUXO 01B — Onboarding 1º Acesso (+1 Token Grátis)` + `Mobile — Onboarding 1º Acesso`
3. `MVP 05 — Meu Perfil` (`Iniciais`/`Padrão`, `Google • Principal`, `Discord` + `Desvincular`, `Microfone padrão` + `Saída de áudio padrão`, `Sair` + `Excluir conta`) + `Mobile 07 — Meu Perfil`
4. `FLUXO 01C — Erro de Login & Conta Suspensa` (`suporte@boraduo.com` copiável) + `Mobile — Erro de Login & Conta Suspensa`
5. `FLUXO 07A — 404 Página Não Encontrada` (mago pixelado original `31:1740`) + `Mobile — 404 Página Não Encontrada`
6. `FLUXO 07B — 500 Erro de Servidor` + `Mobile — 500 Erro de Servidor`

### 4. `02 · Home Logada, Mic & Busca` (4 pares Desktop + Mobile lado a lado)
1. `MVP 02 — Home Logada (Seleção de Jogos)` + `Mobile 02 — Home Logada`
2. `FLUXO 02B — Home Saldo 0 & Erro Código de Sala` (mesmo layout exato da Home Logada, alterando apenas o estado de 0 tokens + erro inline no código) + `Mobile — Home Saldo 0 & Erro Código`
3. `MVP 04 — Microfone (Permissão e Bloqueado)` + `Mobile — Microfone (Permissão e Bloqueado)`
4. `MVP 03 — Sala: Procurando seu Duo (Estilo Omegle)` + `Mobile 03 — Sala: Procurando Duo`

### 5. `03 · Sala, Match & Segurança` (7 pares Desktop + Mobile lado a lado)
1. `MVP 08 — Sala de Chamada` + `Mobile — Sala de Chamada` (`Você` à esquerda/topo + código de sala copiável na HUD)
2. `MVP 09 — Sala: Match e Câmera Ligada` + `Mobile 04 — Sala Touch (Match)`
3. `MVP 10 — Sala: Parceiro Trocou e Estados` (câmera desabilitada com `!` + popup sem `+18` e `0/10` trocas) + `Mobile — Sala: Parceiro Trocou & <18`
4. `FLUXO 10B — Sua Conexão Caiu (Reconectando & Offline)` + `Mobile — Sua Conexão Caiu` (tempo pausado, tentativas de reconexão e código copiável para voltar pela Home)
5. `MVP 11 — Segurança (Denunciar & Bloquear)` (apenas 1 botão `Cancelar` à esquerda) + `Mobile — Segurança (Denunciar & Bloquear)`
6. `FLUXO 11B — Pós-Bloqueio (Redirecionamento Automático)` + `Mobile — Pós-Bloqueio (Redirecionamento)`
7. `MVP 12 — Fim de Sessão (/finished)` (limpa, sem bloco "Acabaram os tokens?") + `Mobile 06 — Fim de Sessão (/finished)`

### 6. `04 · Tokens & Stripe Checkout` (3 pares Desktop + Mobile lado a lado)
1. `MVP 06 — Meus Tokens & Histórico` + `Mobile — Meus Tokens & Histórico`
2. `MVP 07 — Comprar Tokens (Stripe)` + `Mobile 05 — Comprar Tokens (Stripe)`
3. `MVP 07B — Resultado do Pagamento (Modal Stripe)` + `Mobile — Modal Retorno Stripe`

### 7. `05 · Design System & Avisos` (4 pranchas)
- `Variantes 01 — Paleta, Ícones, Botões e Cabeçalhos`
- `Variantes 02 — HUD e Barra de Controles da Sala`
- `Variantes 03 — Saldo 0, Sem Microfone, Stripe e /finished`
- `Avisos do Sistema (1440x760)` — 6 cards: `Conexão caiu`, `Áudio instável`, `Calma aí!`, `Nada é gravado`, `Algo deu errado` (erro pontual) e `Sua sessão expirou`

## Paleta Oficial (Travada) & Fontes
- **Cores (20 únicas — 100% original, `foreignHexes: []`):** `#221D1D`, `#393A3E`, `#23262D`, `#282828`, `#252728`, `#383A3D`, `#FF2261`, `#AC2147`, `#EDCFAA`, `#FFF2D7`, `#FECF8F`, `#4CA9FF`, `#D0F119`, `#FFFFFF`, `#C4C4C4`, `#D9D9D9`, `#000000` (+ tons originais do pixel art clonado `#835331`, `#5F2F0C`, `#BC703C`).
- **Fontes obrigatórias (`Faithful: yes` com `--font-policy=strict`):** `Inter` (`bundled`), `Poppins` (`~/Library/Fonts/`), `Press Start 2P` (`~/Library/Fonts/PressStart2P-Regular.ttf`).
