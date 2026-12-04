# Naza Refeições

Aplicativo de desktop para Windows que organiza pedidos, clientes e o envio para a cozinha pelo WhatsApp. Os dados ficam só no computador, em um banco SQLite local.

## Requisitos

- Windows 10 ou Windows 11 (64 bits)
- [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) — já vem na maioria dos PCs; o instalador tenta obter se estiver faltando
- Conexão com a internet apenas se você for enviar pedidos pelo WhatsApp

Não é preciso instalar Node, Rust nem nenhum ambiente de programação.

## Como instalar

1. Abra a página **[Releases](../../releases)** deste repositório.
2. Na versão mais recente, baixe o arquivo `Naza Refeicoes_..._x64-setup.exe`.
3. Execute o instalador e conclua os passos (não precisa de permissão de administrador).
4. Abra **Naza Refeicoes** pelo menu Iniciar.

Se o Windows mostrar o aviso do SmartScreen (“O Windows protegeu o seu PC”):

1. Clique em **Mais informações**.
2. Clique em **Executar assim mesmo**.

Isso acontece porque o instalador ainda não está assinado com um certificado comercial. O arquivo veio deste repositório.

## Primeiro uso

1. Abra o aplicativo.
2. Em **Configurações**, informe o WhatsApp da cozinha com código do país, DDD e número (exemplo: `5511999999999`) e escolha o tamanho da fonte.
3. Cadastre as refeições e os clientes.
4. Lance os pedidos em **Pedidos**. O dashboard mostra o movimento do dia.

Para enviar o pedido à cozinha, o WhatsApp Desktop no mesmo PC ajuda. Se o aplicativo não estiver instalado, o Naza tenta abrir o WhatsApp Web no navegador.

## Onde ficam os dados

O banco **não** é gravado em `Program Files`. O arquivo fica na pasta de configuração do usuário:

`%AppData%\com.nazarefeicoes.app\naza-refeicoes.db`

Caminho típico:

`C:\Users\<seu-usuario>\AppData\Roaming\com.nazarefeicoes.app\naza-refeicoes.db`

Para fazer backup, feche o aplicativo e copie esse arquivo `.db`. Para restaurar, feche o aplicativo e substitua o arquivo pelo backup.

## Atualizar

Baixe o instalador da Release mais nova e execute de novo. Os pedidos e clientes já cadastrados permanecem, desde que o identificador do app não tenha mudado.

## Problemas comuns

| Situação | O que fazer |
| --- | --- |
| SmartScreen bloqueia o `.exe` | Mais informações → Executar assim mesmo |
| O app não abre / pede WebView2 | Instale o [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) e tente de novo |
| Não abre o WhatsApp da cozinha | Confira o número em Configurações. Instale o WhatsApp Desktop ou use o WhatsApp Web |
| Pedidos “sumiram” depois de reinstalar o Windows | Restaure o arquivo `naza-refeicoes.db` do backup |

## Publicar uma nova versão (mantenedor)

O instalador Windows é gerado no GitHub Actions quando uma tag `v*` é enviada.

```bash
git tag v0.1.0
git push origin v0.1.0
```

Ajuste a versão em `package.json`, `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml` antes da tag. O workflow cria um rascunho de Release com o `.exe`; revise e publique na página de Releases.
