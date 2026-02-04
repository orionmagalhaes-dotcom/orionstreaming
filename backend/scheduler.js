const cron = require('node-cron');
const { scrapeKissAsian } = require('./scraper');
const axios = require('axios');

const BACKEND_URL = 'http://localhost:3001';

// Executar scraping diariamente às 03:00
cron.schedule('0 3 * * *', async () => {
    console.log('⏰ Executando scraping agendado...');

    try {
        // Primeiro sincronizar provedores CloudStream
        await axios.post(`${BACKEND_URL}/api/providers/sync`);
        console.log('✅ Provedores CloudStream sincronizados');

        // Depois executar scraping
        await scrapeKissAsian();
        console.log('✅ Scraping concluído');

    } catch (error) {
        console.error('❌ Erro no job agendado:', error);
    }
});

console.log('🕐 Scheduler iniciado - scraping será executado diariamente às 03:00');
console.log('   Para executar manualmente, use: node scraper.js --scrape');
