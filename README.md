# Amigo Secreto

Aplicação simples para a família registrar sugestões de presente do amigo secreto de Natal. Cada pessoa tem sua própria seção com um campo de texto; os dados são salvos no Firestore e sincronizados entre todos que acessarem a página.

![React](https://img.shields.io/badge/-ReactJs-61DAFB?logo=react&logoColor=white&style=for-the-badge) ![Firebase](https://img.shields.io/badge/Firebase-039BE5?style=for-the-badge&logo=Firebase&logoColor=white)

## Funcionalidades

- Lista de convidados com menu lateral de navegação rápida
- Marcação visual (check dourado) de quem já registrou uma sugestão
- Validação: não permite salvar um campo vazio
- Botão de "voltar ao topo" ao rolar a página

## Pré-requisitos

- Node.js 18+ e npm
- Um projeto no [Firebase](https://console.firebase.google.com/) com Firestore habilitado

## Configuração

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz do projeto com as credenciais do seu projeto Firebase (veja em **Configurações do projeto → Seus apps** no console do Firebase):

   ```bash
   REACT_APP_FIREBASE_API_KEY=
   REACT_APP_FIREBASE_AUTH_DOMAIN=
   REACT_APP_FIREBASE_PROJECT_ID=
   REACT_APP_FIREBASE_STORAGE_BUCKET=
   REACT_APP_FIREBASE_MESSAGE_SENDER_ID=
   REACT_APP_FIREBASE_APP_ID=
   ```

   O `.env` nunca deve ser commitado (já está no `.gitignore`).

3. No Firestore, configure as regras de segurança para liberar leitura/escrita na coleção `sugestoes`:

   ```
   rules_version = '2';

   service cloud.firestore {
     match /databases/{database}/documents {
       match /sugestoes/{docId} {
         allow read, write: if true;
       }
     }
   }
   ```

   > Essa regra libera acesso para qualquer pessoa com o link — adequado para um uso familiar informal, mas não para dados sensíveis.

4. Edite a lista de convidados em `src/Sugestoes.js` (constante `NAMES`).

## Uso

```bash
npm start       # inicia o servidor de desenvolvimento em http://localhost:3000
npm run build   # gera o build de produção em /build
npm run lint    # roda o ESLint
npm run prettier-fix  # formata o código com Prettier
```

## Stack

- [React](https://react.dev/) (Create React App)
- [Firebase Firestore](https://firebase.google.com/docs/firestore) para persistência
- [react-hook-form](https://react-hook-form.com/) para os formulários
- [react-toastify](https://fkhadra.github.io/react-toastify/) para notificações
