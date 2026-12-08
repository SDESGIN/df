# MACALORANT 3.3 — GitHub + Netlify

**Projeto da comunidade.** Esta edição inclui tutorial opcional de 9 passos e foi reconstruída com a identidade visual e a especificação disponíveis. **Não é uma cópia idêntica dos arquivos da V3.2 anteriormente entregues**; como aquele ZIP não estava disponível para reabertura, não foi possível fazer um patch byte a byte. Esta versão usa esquema de banco novo: teste em site/repositório separado antes de trocar seu projeto existente.

## Instruções rápidas

1. Extraia `MACALORANT_FINAL_COM_TUTORIAL.zip`. Os arquivos já ficam **na raiz**; não há uma pasta externa obrigatória.
2. Crie um **novo repositório** no GitHub (recomendado para não perder sua versão atual). Em **Add file → Upload files**, arraste todo o conteúdo extraído, mantendo as subpastas `assets/`, `netlify/`, `scripts/` e `tests/`.
3. No [Netlify](https://app.netlify.com/), escolha **Add new project → Import an existing project**, conecte o GitHub e selecione esse repositório.
4. Configuração: **Build command:** `npm run build` · **Publish directory:** `dist` (já estão no `netlify.toml`). Em geral basta confirmar e publicar.
5. Na área **Project configuration → Environment variables**, crie:
   - `MACALORANT_ADMIN_USER` = seu nome de usuário administrativo (ex.: `Macalorant123`)
   - `MACALORANT_ADMIN_PASSWORD` = **uma senha nova, forte, exclusiva, de pelo menos 12 caracteres**; não utilize `4423`.
   - Os segredos são para **Functions**, e não devem ser colocados em `app.js`, HTML, screenshots ou GitHub.
6. O Netlify Database é a fonte de dados desta versão. O pacote instala `@netlify/database` e inclui `netlify/database/migrations/20261208000100_initial.sql`, que será aplicada automaticamente **a um banco novo**. Se o painel exigir, abra **Data & Storage → Database → Create a database**. Não adicione `NETLIFY_DB_URL` manualmente.
7. Depois do deploy, teste `https://SEU-SITE.netlify.app/api/health`. Espera-se `{"ok":true,"database":"connected"}`. Se aparecer erro, verifique **Deploys** e os logs de **Functions**, além do estado da migração.
8. Abra seu domínio em uma janela normal e outra anônima. Crie **duas contas diferentes**, guarde os códigos de recuperação e teste o fluxo descrito abaixo.

## O que funciona no código

- Cadastro sem e-mail com Riot ID + TAG em campos separados, TAG com ou sem `#`, senha por hash, código de recuperação de uso único, sessões com cookie HttpOnly.
- Tutorial de nove telas: aparece na primeira entrada na arena, tem **Pular**, **Voltar**, **Próximo**, **Concluir** e **Como usar** para reabrir. Sua conclusão fica salva nesse navegador.
- Saldo inicial de 100 MacaCoins gratuitas e passe gratuito de cinco resgates: +100, Expert, +200, Aimbot, +300; depois recomeça.
- Lobbys 1v1 a 5v5, criação, seleção de times, preenchimento de vagas, escolha de mapa pelo anfitrião, chat por sala, sinalização manual de início.
- Placar enviado por um jogador, com print opcional compactado, confirmado ou contestado por alguém do time adversário. Disputas são resolvidas por administrador.
- Progressão comunitária de seis emblemas, +15% por vitória e −10% por derrota em lobbys comunitários marcados como Ranked; tabela por vitórias. **Não é o rank oficial do VALORANT nem um sistema verificado de habilidade.**
- Equipes, inscrição em campeonatos, criação de campeonatos apenas por administrador, prêmios de moedas livres com auditoria.
- Admin por **Alt+J** ou pelo link Admin no acesso. O servidor só aceita credenciais configuradas no Netlify.
- Interface responsiva com assets oficiais otimizados.

## Restrições importantes para publicação

- **Apostas e cobrança de MacaCoins foram retiradas.** A política de terceiros de VALORANT proíbe funcionalidades de apostas; o projeto não deve oferecer conversão, saque ou compra de moedas.
- **A classificação é de participação interna**, não uma alternativa validada ao ranque de habilidade oficial. Revise as exigências de registro do produto na [Riot Developer Portal](https://developer.riotgames.com/docs/valorant) antes de divulgar.
- O projeto **não foi implantado na sua conta Netlify nem conectado a um PostgreSQL real por mim**. Os testes disponíveis nesta entrega não substituem um teste de ponta a ponta online.
- Este pacote **não migra dados de versões anteriores**. Ao usar um banco novo, contas do projeto antigo não aparecem automaticamente. Se sua Macalorant já está publicada e tem usuários, guarde backup e teste em um site separado.
- Um sistema público precisa ainda de revisão de segurança, política de privacidade com contato efetivo, operação de moderação, teste com tráfego, termos de uso e adequação às leis aplicáveis. As páginas `regras.html` e `privacidade.html` são modelos a completar.

## Como usar como jogador

1. Informe Riot ID, TAG (`BR1` ou `#BR1`) e uma senha **exclusiva da Macalorant**.
2. Ao cadastrar, guarde seu código de recuperação; você só o verá uma vez. Se pulou o tutorial, reabra em **Como usar**.
3. Vá a **Lobbys** para entrar no time vermelho ou azul de uma sala com vaga; ou vá a **Criar Sala**.
4. O criador escolhe mapa e inicia a partida quando ambos os times estiverem completos.
5. No chat, combinem o código do lobby que será criado **dentro do VALORANT**. O site não abre o jogo automaticamente.
6. Depois de jogar, informe o placar; alguém do time adversário confirma, ou contesta para revisão.
7. Resgate o **Passe** diário e acompanhe seus emblemas em **Ranked** e vitórias em **Ranking**.
8. Crie uma **Equipe** e o capitão poderá inscrevê-la em **Campeonatos**.

## Verificação básica

No computador com Node.js 20 ou superior instalado:

```bash
npm install
npm run check
npm test
npm run build
```

Use `npx netlify dev` após conectar a CLI e o banco para testar as Functions localmente. **Abrir `index.html` pelo Explorer não conecta à API**. Para teste público, abra o site publicado pelo Netlify.

## Estrutura

```text
index.html, app.js, styles.css, tutorial.js       Interface
assets/                                           Logo, mascote, emblemas
netlify/functions/api.mjs                         API em JavaScript
netlify/database/migrations/                      Banco/Postgres
netlify.toml, package.json                        Deploy automático
scripts/build.mjs                                 Gera dist/
README.md, HOSPEDAR-PASSO-A-PASSO.html            Instruções
```

Macalorant é projeto independente, não afiliado, patrocinado ou endossado pela Riot Games.
