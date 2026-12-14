# Quiz Show

Jogo estilo Jeopardy para o navegador, com buzina pelo celular. Site: https://gpizutti-claude.github.io/jeopardy/

## Arquivos

- `telao.html` + `jogo.js`: tela projetada. Menu inicial, painel, pistas (com uma ou mais imagens opcionais na pista e na resposta), Daily Double, pergunta final e placar.
- `banco.js`: lê `banco/questoes.json` e sorteia painéis equilibrados (fácil nas linhas 1 e 2, média na 3, difícil nas 4 e 5), sem repetir categoria nem resposta no mesmo jogo.
- `jogador.html?sala=ABCD`: celular do jogador. Buzina, aposta do Daily Double e aposta e resposta da pergunta final.
  Ao entrar, o celular escolhe ser competidor (de uma equipe da lista ou de uma equipe nova, criada com o nome digitado) ou apresentador. Só um celular pode ser o apresentador: ele conduz o jogo inteiro sem mouse nem teclado (começa o jogo, escolhe a casa, troca de rodada, libera a buzina, julga, conduz o Daily Double e a pergunta final e ajusta o placar), vendo a resposta e a explicação de cada pista.
- `sala.js`: sala online do telão (QR code, arbitragem da buzina, Daily Double e pergunta final pelo celular).
- `rede.js`: Firebase Realtime Database, sincronização de relógio e classificação dos toques.

## Como jogar

1. No menu, escolha as equipes e a origem do painel: sorteio do banco (por tema), Excel no modelo `modelos/Modelo_Quiz_Show.xlsx` (botão "Baixar modelo do Excel" no menu; o arquivo antigo `JeopardyQuestionTemplate` continua aceito) ou painel de exemplo.
2. "Abrir sala" mostra o QR code para os celulares.
3. Clique numa casa, leia a pista e aperte **Espaço**: as buzinas são liberadas e o cronômetro de 10 s começa sozinho. **R** mostra a resposta e a explicação; **Esc** volta ao painel.
4. Há um Daily Double escondido em cada rodada (pode ser desligado no menu, passo 2). A equipe que o encontra aposta (pelo telão ou pelo celular) e responde sozinha. A aposta vai do valor da casa até todo o placar da equipe; com placar menor que o valor da casa (ou negativo), aposta o valor da casa. O campo já vem preenchido com o valor da casa.
5. Na pergunta final, cada equipe aposta e responde pelo celular, em segredo. O telão revela todas as respostas juntas, e o apresentador marca acerto ou erro.

## Banco de questões

`banco/questoes.json`: `{ versao, atualizadoEm, questoes: [ { id, tema, categoria, dificuldade ("facil" | "media" | "dificil"), valor, pista, resposta, explicacao, imagem, creditoImagem, fonte, tipo, status, final, tags, origemId } ] }`. Imagens ficam em `imagens/`, sempre com licença livre e crédito.

## Como a buzina fica justa

O telão agenda a liberação para daqui a 600 ms no relógio do servidor. Cada celular sincroniza o próprio relógio, acende no mesmo instante e mede o tempo de reação localmente; assim, a diferença de ping não decide quem ganha. Toque antes da liberação bloqueia a buzina por 12 s (vale também para a pista seguinte, se ainda não tiver acabado) e aparece em vermelho no telão e no celular do apresentador; diferenças menores que 20 ms aparecem como empate técnico.

## Visual

Cores, fontes (Oswald, Libre Baskerville e Inter, do Google Fonts) e texturas são livres e apenas lembram o estilo do programa; o jogo não usa o logotipo, as músicas nem outros elementos de marca do Jeopardy.

## Modelo de Excel

`modelos/Modelo_Quiz_Show.xlsx` tem as abas INSTRUÇÕES, PAINEL (rodada 1 em A4:F33, rodada 2 em A35:F64, título em B1), PERGUNTA_FINAL (B1, B3, B4, B5), EXEMPLO e PROMPT_IA (texto pronto para pedir a uma IA que monte o painel). Para regenerá-lo: `python3 modelos/gerar_modelo.py`.
