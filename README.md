# Jeopardy de Reumatologia

Jogo estilo Jeopardy para o navegador, com buzina pelo celular.

- `telao.html`: tela projetada (painel, pistas, placar, pergunta final). Funciona sem internet; importa painéis no modelo Excel `JeopardyQuestionTemplate`.
- `jogador.html?sala=ABCD`: buzina no celular. Os jogadores entram pelo QR code exibido no telão em "Abrir sala".
- `rede.js`: Firebase Realtime Database, sincronização de relógio e classificação dos toques.
- `sala.js`: sala online do telão e arbitragem da buzina.

## Como a buzina fica justa

O telão agenda a liberação para daqui a 600 ms no relógio do servidor. Cada celular sincroniza o próprio relógio, acende no mesmo instante e mede o tempo de reação localmente. Assim, a diferença de ping entre celulares não decide quem ganha. Toques antes da liberação bloqueiam o jogador por 0,5 s; diferenças menores que 20 ms aparecem como empate técnico.

## Atalhos do telão

Espaço libera a buzina · R mostra a resposta · Esc volta ao painel · T inicia o cronômetro de 10 s.
