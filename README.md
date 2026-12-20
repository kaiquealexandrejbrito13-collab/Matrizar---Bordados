# Matrizar – Bordados

Painel para criar matrizes de bordado a partir de imagens, com contas e controle de assinantes (Supabase).

Ao abrir, o usuário vê primeiro a tela de login (entrar ou criar conta). O painel só aparece depois de entrar.

Site estático: não precisa de build nem de instalação.

## Estrutura

- `index.html`: o painel inteiro
- `supabase/`: banco (SQL) e função que recebe o aviso de pagamento da Wiven
- `vercel.json`: faz qualquer endereço abrir o painel (evita "página inexistente")
- `.gitignore`: arquivos que não vão para o repositório

## Publicar (GitHub + Vercel)

1. Extraia o zip. Os arquivos precisam ficar na **raiz** do repositório, com `index.html` na primeira pasta, não dentro de outra pasta.
2. No GitHub, crie um repositório e envie os arquivos extraídos (não envie o `.zip`).
3. Na Vercel: **Add New → Project**, escolha o repositório e configure:
   - Framework Preset: **Other**
   - Build Command: vazio
   - Output Directory: vazio
   - Root Directory: `./`
4. Clique em **Deploy**.

## Supabase

O painel usa o projeto Supabase definido perto do fim do `index.html` (`SB_URL` e `SB_KEY`).
No painel do Supabase, em **Authentication → URL Configuration**, coloque o endereço da Vercel em **Site URL** e em **Redirect URLs**. Sem isso o e-mail de confirmação de conta abre no endereço errado.
Use o endereço da Vercel em **Site URL** e adicione `https://seu-painel.vercel.app/**` em **Redirect URLs**. Depois, crie uma conta nova para testar (e-mails antigos continuam com o endereço antigo).

## Acesso só com pagamento confirmado (Wiven)

Como funciona: a Wiven avisa que o pagamento foi aprovado, a função `wiven-webhook` cria o usuário (se for novo) e manda um e-mail para ele criar a senha. O painel só abre para quem tem assinatura com vencimento no futuro (ou é administrador). Reembolso e chargeback encerram o acesso na hora. Renovação soma o período a partir do vencimento atual.

### Passo a passo

1. **Banco:** no Supabase, abra **SQL Editor**, cole o conteúdo de `supabase/migrations/20261220000000_matrizar_assinaturas.sql` e rode. Ele só acrescenta ao que você já tem (uma coluna, uma regra contra pagamento duplicado e a função que libera o acesso) e pode ser rodado de novo sem estragar nada. Ele não recria as suas tabelas, a view `v_assinantes` nem a função `admin_registrar_pagamento`.
2. **Seu usuário administrador:** crie uma conta sua (Authentication → Users → Add user) e rode no SQL Editor, trocando o e-mail:
   `insert into public.admins (user_id) select id from auth.users where lower(email) = lower('seu@email.com');`
3. **Fechar o cadastro aberto:** em **Authentication → Providers → Email**, desligue **Allow new users to sign up**. Assim só a função (e você) criam usuários.
4. **Função:** pelo navegador, cole o arquivo `supabase/colar-no-navegador/wiven-webhook.ts` em **Edge Functions → Deploy a new function → Via Editor** (desligue **Verify JWT**). Ou, com a CLI do Supabase instalada, na pasta do projeto:
   `supabase functions deploy wiven-webhook --no-verify-jwt --project-ref SEU_REF`
5. **Segredos da função:**
   `supabase secrets set WIVEN_WEBHOOK_TOKEN=UMA_SENHA_LONGA APP_URL=https://seu-painel.vercel.app --project-ref SEU_REF`
   Opcionais: `WIVEN_HMAC_SECRET` (se a Wiven assinar os avisos) e `WIVEN_OFFER_MAP` (código da oferta para o período do plano em dias, por exemplo `{"JXBHIKX":30,"QC4D718":180,"L0IPGAS":365}`; já vem assim por padrão. O plano é achado na tabela `planos` pelo período em dias).
6. **Na Wiven:** cadastre o webhook com este endereço e marque os eventos de compra aprovada, reembolso, chargeback e cancelamento de assinatura:
   `https://SEU_REF.supabase.co/functions/v1/wiven-webhook?token=UMA_SENHA_LONGA`
7. **Endereços do painel:** em **Authentication → URL Configuration**, coloque o endereço da Vercel em **Site URL** e `https://seu-painel.vercel.app/**` em **Redirect URLs**.
8. **E-mail:** o e-mail de convite sai pelo e-mail padrão do Supabase, que tem limite baixo de envios por hora. Para uso real, configure um SMTP próprio em **Authentication → SMTP Settings** e ajuste o texto do modelo **Invite user** em **Authentication → Email Templates**.
9. **Teste:** faça uma compra de teste (ou use o teste da Wiven) e confira no SQL Editor: `select * from public.eventos_gateway order by id desc;`. A coluna `resultado` diz o que aconteceu (`usuario_criado_e_liberado`, `acesso_renovado`, `plano_nao_identificado`, `sem_email`, `ignorado`...).

### Importante

- A Wiven não publica o formato do aviso, então a função procura e-mail, status, plano e valor em qualquer parte do que chegar. Depois do primeiro teste, olhe a tabela `eventos_gateway`: se algum campo não foi reconhecido, o `payload` guardado mostra o formato real e a leitura é ajustada em `supabase/functions/wiven-webhook/extract.ts`.
- Pagamentos que a função não conseguir ligar a um plano não liberam o acesso. Nesse caso use **Registrar pagamento** no painel de assinantes.
- O botão "Assinar" da tela de acesso bloqueado aparece quando você preencher `LINK_COMPRAR` no `index.html`.
- O bloqueio do painel acontece no navegador. Os projetos de bordado ficam no aparelho de cada pessoa, então quem sabe mexer no navegador consegue abrir a tela. A proteção real dos dados de assinantes e pagamentos fica no banco (regras de acesso por usuário).
