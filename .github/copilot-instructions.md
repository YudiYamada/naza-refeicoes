# Diretrizes do Projeto — Desktop App (Tauri + React + TypeScript + SQLite)

## Stack e Arquitetura
- Runtime Desktop: Tauri v2 (alvo Windows) com frontend em React, TypeScript estrito e Vite.
- Banco de dados: SQLite local via `@tauri-apps/plugin-sql`.
- Gerenciamento de estado assíncrono: TanStack Query (`useQuery` e `useMutation`) para todas as operações de leitura e escrita no SQLite.
- Validação e formulários: Zod + React Hook Form.

## Estrutura de Pastas Obrigatória
- `src/components/`: Componentes de UI genéricos e agnósticos de domínio.
- `src/pages/dashboard/`: Página principal do dashboard.
- `src/pages/orders/`: Página de pedidos.
- `src/pages/clients/`: Página de clientes.
- Cada página deve conter `components/`, `hooks/` e `types/` apenas quando esses arquivos forem necessários.
- Componentes exclusivos de uma página devem ficar dentro da respectiva pasta `src/pages/<pagina>/components/`.
- Componentes exclusivos de uma página não devem ser reutilizados ou importados por outras páginas.
- `src/features/<dominio>/`: Módulos isolados contendo `components/`, `hooks/`, `schemas/` e `types/`.
- `src/lib/db/repositories/`: Única camada autorizada a executar queries SQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).
- `src/lib/tauri/`: Wrappers tipados para plugins nativos do Tauri (dialog, fs, updater, etc.).
- `src/lib/utils/`: Funções puras reutilizáveis (formatação de moeda BRL, conversão reais/centavos, datas, cálculos).

## Regras de Componentização
- Páginas completas devem ficar em `src/pages/<pagina>/`.
- Componentes exclusivos de uma página devem ficar em `src/pages/<pagina>/components/`.
- Componentes reutilizáveis entre páginas ou independentes do domínio devem ficar em `src/components/`.
- Componentes compartilhados por mais de uma feature devem ficar em `src/components/`, não serem duplicados entre features.
- Componentes da própria feature podem ficar em `src/features/<dominio>/components/`.
- Use named exports para componentes React.
- Prefira componentes pequenos e coesos. Evite componentes com responsabilidades de navegação, dados e apresentação ao mesmo tempo.

## Regras de Clean Code e DRY (Don't Repeat Yourself)
- **Valores Monetários em Centavos:** Armazene e manipule todos os valores monetários como números inteiros em centavos (ex.: `price_cents`, `total_cents` com tipo `INTEGER` no SQLite e `z.number().int()` no Zod). Nunca utilize `FLOAT`/`REAL` ou decimais no banco nem cálculos com ponto flutuante na lógica de negócio. Converta para reais (`R$`) apenas na camada de apresentação usando helpers centralizados em `src/lib/utils/` (ex.: `formatCentsToBRL`, `parseBRLToCents`).
- **Zero SQL na UI:** Nunca importe o cliente do banco ou escreva SQL dentro de componentes React ou hooks de interface; delegue sempre para `src/lib/db/repositories/`.
- **Single Source of Truth:** Defina schemas de entidades com Zod em `schemas/` e derive os tipos TypeScript via `z.infer<typeof Schema>`. Não duplique tipos manualmente.
- **Tipagem Estrita:** Nunca utilize `any` ou `@ts-ignore`. Tipar explicitamente parâmetros, retornos de repositórios e payloads.
- **Funções Pequenas e Coesas:** Cada função ou componente deve ter uma única responsabilidade. Extraia lógicas repetidas (máscaras, cálculos, validações) para `src/lib/utils/`.
- **Sem `useEffect` para Data Fetching:** Use `useQuery` para leituras e `useMutation` com `queryClient.invalidateQueries` para mutações no banco.
- **Tratamento de Erros:** Capture erros nas camadas de repositório/Tauri e retorne mensagens claras em português para feedback na UI.

## Cuidados com SQLite no Windows
- **Localização do banco:** Nunca grave o banco em `Program Files`. Use um diretório gravável do usuário e confirme o caminho efetivo no Windows. Para dados locais, prefira `%LocalAppData%`; use `%AppData%` somente quando o roaming for intencional. Evite OneDrive, Dropbox, Google Drive, pastas redirecionadas e compartilhamentos de rede.
- **Tauri SQL:** O caminho relativo `sqlite:<arquivo>` de `@tauri-apps/plugin-sql` é resolvido pelo plugin em `app_config_dir` (normalmente `%AppData%\<identifier>` no Windows). Verifique essa localização na instalação e não presuma que ela equivale a `%LocalAppData%`.
- **Concorrência:** Configure e verifique `busy_timeout` em todas as conexões. Considere WAL para bancos em disco local quando houver leituras e escritas concorrentes; confirme o modo efetivo e mantenha os arquivos `-wal` e `-shm` junto ao banco. Não use WAL em compartilhamentos de rede ou pastas sincronizadas. Serialize as escritas quando houver múltiplas origens.
- **Pool e PRAGMAs:** O plugin usa um pool SQLx. Um `PRAGMA` executado uma única vez pode afetar somente a conexão que o recebeu; opções por conexão, como `foreign_keys`, devem estar ativas em cada conexão. Confira os padrões da versão realmente instalada: no SQLx 0.8.6, `busy_timeout` é 5 segundos e `foreign_keys` fica habilitado por padrão; `journal_mode` não é definido (SQLite usa `DELETE`) e `synchronous` permanece em `FULL`.
- **Transações:** Agrupe operações que precisam ser atômicas em uma transação na mesma conexão. Não envie `BEGIN`, operações e `COMMIT` em chamadas independentes pelo pool do plugin, pois elas podem usar conexões diferentes. Use uma API que mantenha a conexão da transação ou implemente a operação no backend nativo do Tauri.
- **Queries e tipos:** Use sempre queries parametrizadas para valores; nunca concatene dados do usuário ao SQL. Valide e converta tipos na aplicação (por exemplo, dinheiro como inteiros em centavos e datas em formato validado).
- **Recursos e durabilidade:** Feche pools/conexões explicitamente quando o ciclo de vida da aplicação exigir; confirme também o fechamento no encerramento do app. Não reduza `synchronous` sem uma decisão documentada sobre durabilidade; `NORMAL` só deve ser considerado com WAL e avaliação do risco de perda após falha.
- **Integridade e backup:** Execute `PRAGMA integrity_check` em rotinas de diagnóstico/manutenção. Não copie o arquivo principal enquanto houver escrita ativa; prefira a API de backup do SQLite ou `VACUUM INTO` para gerar uma cópia consistente, incluindo a necessidade de preservar/gerenciar os arquivos auxiliares do WAL.

## Convenções de Nomenclatura e Idioma
- Arquivos em `kebab-case` (ex.: `order-repository.ts`, `create-order-modal.tsx`).
- Componentes React em `PascalCase` com named exports (`export function OrderList()`).
- Colunas e campos monetários sempre com o sufixo `_cents` (ex.: `price_cents`, `discount_cents`, `total_cents`).
- Código, variáveis, tabelas e colunas SQL em inglês; textos de interface, mensagens de erro e respostas do chat em português (pt-BR).