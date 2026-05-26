// lab01.js
const https = require('https');
const URL_ALVO = 'https://toscrape.com';

function buscarHTML(url) {
  return new Promise((resolve, reject) => {
    // TODO 1: usar https.get para buscar a URL
    https.get(url, (res) => {
      let html = '';
      
      // TODO 2: acumular os chunks em uma variável html
      res.on('data', chunk => {
        html += chunk;
      });
      
      // TODO 3: ao finalizar (evento 'end'), chamar resolve(html)
      res.on('end', () => {
        resolve(html);
      });
    }).on('error', (err) => {
      // TODO 4: em caso de erro, chamar reject(err)
      reject(err);
    });
  });
}

function extrairLinks(html) {
  // TODO 5: criar uma Regex com a flag 'g' para capturar href="..."
  const regex = /href="([^"]+)"/g;
  
  // TODO 6: retornar um array com todas as URLs encontradas
  const matches = [...html.matchAll(regex)];
  return matches.map(m => m[1]); // m[1] = grupo de captura (apenas a URL)
}

// Execução do script
buscarHTML(URL_ALVO)
  .then(html => {
    const links = extrairLinks(html);
    console.log(`Total de links encontrados: ${links.length}`);
    links.forEach(link => console.log(link));
  })
  .catch(err => console.error('Erro:', err.message));

/*
===============================================================================
Perguntas de reflexão:

1. O que acontece se a URL usar HTTP em vez de HTTPS? O mesmo módulo funciona?
Resposta: Não, o módulo 'https' não funciona nativamente para URLs 'http://'.
O protocolo HTTPS utiliza uma camada de segurança (SSL/TLS) diferente. Caso a URL 
mude para HTTP, o código gerará um erro ou falhará. Para suportar HTTP, seria 
necessário usar o módulo nativo 'http' do Node.js ou tratar dinamicamente a URL.

2. Por que o evento 'data' pode ser disparado múltiplas vezes?
Resposta: O Node.js trabalha com streams (fluxos de dados) não-bloqueantes. 
Quando uma página web é baixada, o servidor não envia todo o arquivo de uma vez só, 
mas sim dividido em pedaços chamados "chunks". O evento 'data' é disparado toda vez 
que um novo chunk chega pela rede e é colocado no buffer.
===============================================================================
*/
