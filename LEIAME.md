# CPD na Vercel (plano gratuito)

Arquivos: `index.html` (o sistema), `api/estado.js` (login do ADM + estado compartilhado), `vercel.json`.

## Publicar
1. Crie conta grátis em vercel.com (pode entrar com GitHub/Google).
2. Coloque esta pasta num repositório do GitHub e clique em **Add New → Project** na Vercel
   (ou, com o terminal: `npm i -g vercel` e depois `vercel` dentro da pasta).
3. Deploy. O site já abre e funciona; o ADM entra com a senha atual.

## Deixar a falha simulada visível para todos (recomendado)
1. No projeto, aba **Storage** → **Marketplace** → **Upstash Redis** (plano Free) → conectar ao projeto.
2. Faça **Redeploy**. Pronto: o que o ADM simular aparece para todo mundo, em tempo real.
Sem esse passo o site funciona, mas a falha só aparece no navegador de quem simulou.

## Trocar a senha do ADM
Gere o SHA-256 da nova senha e salve em **Settings → Environment Variables** com o nome `ADM_HASH`. Redeploy.
