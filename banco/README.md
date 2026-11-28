# Banco de questões

`questoes.json` é o banco lido pelo menu inicial do jogo. Cada questão tem `id`, `tema`, `categoria`, `dificuldade` (`facil`, `media`, `dificil`), `valor` (do painel original, opcional), `pista`, `resposta`, `explicacao`, `imagem`, `creditoImagem`, `fonte`, `tipo` (`original`, `invertida`, `variacao`), `status` (`revisada`, `rascunho`, `descartada`), `final`, `tags` e `origemId` (questão da qual a variação ou inversão derivou).

Temas: Reumatologia, Síndrome de Sjögren, Pediatria, História da medicina, Conhecimentos gerais, Medicina geral e Clínica e metodologia.

A revisão médica é feita na planilha `Banco_Completo_Jeopardy_REVISAO.xlsx` (pasta do projeto). Depois de revisada, `planilha_para_json.py` regenera este arquivo.

Imagens: `imagens/manual1-*` vieram do painel manual 1 do Gustavo (origem a confirmar). As demais imagens apontam para a Wikimedia Commons via `Special:FilePath`; autor e licença de cada uma devem ser conferidos na página do arquivo antes de marcar a questão como revisada.
