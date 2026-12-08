# Domfalatudo

Site pessoal estático de Dominic Enzo Godinho Ferreira (Domfalatudo), feito com HTML, CSS e JavaScript, sem framework e sem etapa de build. Publicado na Vercel com a pasta `public/` como saída.

## Estrutura

- `public/`: páginas, estilos e arquivos de indexação.
- `vercel.json`: configuração de publicação e cabeçalhos.
- `.env.example`: modelo de variável de ambiente (sem valor).

## Progressive Web App

O site pode ser instalado em dispositivos compatíveis e mantém suas páginas e recursos principais disponíveis offline. O manifesto está em `public/manifest.webmanifest`, o service worker em `public/sw.js` e os ícones são derivados de `public/assets/Domfalatudo Foto.png`.

Ao alterar os arquivos armazenados offline, atualize a lista `APP_SHELL` e incremente `CACHE_NAME` em `public/sw.js` para invalidar o cache anterior. A instalação exige HTTPS ou um ambiente local seguro.

A seção 10 (assistente de IA) não foi implementada porque não houve confirmação de aprovação do responsável legal. Por isso, `api/chat.js` e `public/js/assistente.js` não existem neste projeto.

## Conteúdo e perfis

Os links públicos configurados são GitHub, Instagram, YouTube e LinkedIn. Ao adicionar outra rede, confirme o endereço do perfil antes de publicá-lo.

O canal do YouTube e a playlist de vídeos enviados já estão configurados em `public/videos.html`, `public/redes.html` e nos dados estruturados de `public/index.html`.

Mantenha o conteúdo atualizado quando houver mudanças:

- `public/agora.html`: revise o foco atual e a data da última atualização.
- `public/projetos.html`: mantenha as descrições, tecnologias, papéis e links dos projetos corretos.
- `public/sobre.html`: revise a apresentação para que continue refletindo a pessoa e os interesses atuais.

## Publicação na Vercel

1. Crie um repositório com esta pasta.
2. Acesse o painel da Vercel e importe o repositório.
3. Defina o nome do projeto como `Domfalatudo` para gerar `domfalatudo.vercel.app`.
4. Mantenha as configurações padrão. O `vercel.json` já define `public/` como diretório de saída.
5. Publique.

Não configure domínio próprio nem contrate serviços pagos sem decisão do responsável legal.

## Teste local

Pré-requisito: Node.js 20 ou superior.

```bash
npx vercel dev
```

O comando usa a configuração do projeto para servir a pasta `public/`. Abra o endereço indicado no terminal para revisar as páginas.

## Google Search Console

Depois de publicar:

1. Acesse o Google Search Console e adicione a propriedade `https://domfalatudo.vercel.app/`.
2. Verifique a propriedade (de preferência pela tag HTML na `public/index.html`).
3. Envie o sitemap: `https://domfalatudo.vercel.app/sitemap.xml`.
4. Solicite a indexação da página inicial.

## Seção 10 (assistente de IA)

Esta seção está pendente de aprovação do responsável legal. Se for aprovada no futuro:

- criar `public/js/assistente.js` e `api/chat.js`;
- configurar `ANTHROPIC_API_KEY` em Settings, Environment Variables, no painel da Vercel (sem colocar a chave no código ou no repositório);
- manter o limite de 10 mensagens por hora por IP e o comportamento descrito no prompt do projeto.
