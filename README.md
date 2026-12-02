# Studaki

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-DD2C00?logo=firebase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

Salas de chat em tempo real por curso universitário. O estudante cria uma conta, entra na sala do seu curso e conversa com os colegas.

## Funcionalidades

- **Cadastro e login** com e-mail e senha (Firebase Authentication)
- **Uma sala por curso:** Análise e Desenvolvimento de Sistemas, Direito e Medicina
- **Mensagens em tempo real** com o Cloud Firestore: as mensagens novas aparecem para todos sem recarregar a página
- Histórico com as 200 mensagens mais recentes de cada sala e rolagem automática para a última

## Tecnologias

- Next.js 15 (App Router) com React 19 e TypeScript
- Firebase Authentication e Cloud Firestore
- Tailwind CSS 4

## Como rodar

1. Crie um projeto no [Firebase](https://console.firebase.google.com), ative o login por **e-mail e senha** em Authentication e crie um banco no **Cloud Firestore**.

2. Copie o `.env.example` para `.env.local` e preencha com as credenciais do app web do seu projeto (Configurações do projeto → Seus apps):

   ```bash
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```

3. Instale as dependências e suba o servidor de desenvolvimento:

   ```bash
   npm install
   npm run dev
   ```

4. Abra [http://localhost:3000](http://localhost:3000).

## Estrutura dos dados

As mensagens ficam no Firestore em `rooms/{curso}/messages`, cada uma com `uid`, `email`, `text` e `createdAt`.

## Estrutura do projeto

```
├── app/
│   ├── page.tsx      login, escolha da sala e chat
│   ├── layout.tsx
│   └── globals.css
└── firebase.js       inicialização do Firebase (Auth e Firestore)
```
