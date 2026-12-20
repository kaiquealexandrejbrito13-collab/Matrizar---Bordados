# Matrizar – Bordados

Painel para criar matrizes de bordado a partir de imagens, com contas e controle de assinantes (Supabase).

Ao abrir, o usuário vê primeiro a tela de login (entrar ou criar conta). O painel só aparece depois de entrar.

Site estático: não precisa de build nem de instalação.

## Estrutura

- `index.html`: o painel inteiro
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
