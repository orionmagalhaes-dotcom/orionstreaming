const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar banco de dados SQLite
const dbPath = path.join(__dirname, 'orion-stream.db');
const db = new Database(dbPath);

// Criar tabelas se não existirem
db.exec(`
  CREATE TABLE IF NOT EXISTS content (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tmdb_id INTEGER,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    source TEXT,
    source_url TEXT,
    poster_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tmdb_id, source)
  );

  CREATE TABLE IF NOT EXISTS episodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content_id INTEGER,
    season INTEGER,
    episode INTEGER,
    title TEXT,
    video_url TEXT,
    source TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (content_id) REFERENCES content(id),
    UNIQUE(content_id, season, episode, source)
  );

  CREATE TABLE IF NOT EXISTS cloudstream_providers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    internal_name TEXT,
    repository_url TEXT,
    url TEXT,
    icon_url TEXT,
    language TEXT,
    tv_types TEXT,
    status INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

console.log('Banco de dados inicializado');

// Rotas

// Listar todo o conteúdo
app.get('/api/content', (req, res) => {
    try {
        const content = db.prepare('SELECT * FROM content ORDER BY updated_at DESC').all();
        res.json(content);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Adicionar conteúdo
app.post('/api/content', (req, res) => {
    try {
        const { tmdb_id, title, type, source, source_url, poster_url } = req.body;

        const stmt = db.prepare(`
      INSERT OR REPLACE INTO content (tmdb_id, title, type, source, source_url, poster_url, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

        const result = stmt.run(tmdb_id, title, type, source, source_url, poster_url);
        res.json({ id: result.lastInsertRowid, success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Listar episódios de um conteúdo
app.get('/api/content/:contentId/episodes', (req, res) => {
    try {
        const episodes = db.prepare(
            'SELECT * FROM episodes WHERE content_id = ? ORDER BY season, episode'
        ).all(req.params.contentId);
        res.json(episodes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Adicionar episódio
app.post('/api/episodes', (req, res) => {
    try {
        const { content_id, season, episode, title, video_url, source } = req.body;

        const stmt = db.prepare(`
      INSERT OR REPLACE INTO episodes (content_id, season, episode, title, video_url, source)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

        const result = stmt.run(content_id, season, episode, title, video_url, source);
        res.json({ id: result.lastInsertRowid, success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Listar provedores CloudStream
app.get('/api/providers', (req, res) => {
    try {
        const providers = db.prepare('SELECT * FROM cloudstream_providers WHERE status = 1').all();
        res.json(providers);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Sincronizar provedores CloudStream
app.post('/api/providers/sync', async (req, res) => {
    try {
        const repos = [
            'https://github.com/lawlietbr/lietrepo/raw/refs/heads/main/builds/plugins.json',
            'https://raw.githubusercontent.com/redblacker8/storm-ext/builds/plugins.json'
        ];

        let totalAdded = 0;

        for (const repoUrl of repos) {
            try {
                const response = await fetch(repoUrl);
                if (!response.ok) continue;

                const plugins = await response.json();

                const stmt = db.prepare(`
          INSERT OR REPLACE INTO cloudstream_providers 
          (name, internal_name, repository_url, url, icon_url, language, tv_types, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);

                for (const plugin of plugins) {
                    // Filtrar apenas plugins de doramas/asian drama
                    const tvTypes = plugin.tvTypes || [];
                    if (tvTypes.includes('AsianDrama') || tvTypes.includes('Anime')) {
                        stmt.run(
                            plugin.name,
                            plugin.internalName,
                            plugin.repositoryUrl,
                            plugin.url,
                            plugin.iconUrl,
                            plugin.language,
                            JSON.stringify(tvTypes),
                            plugin.status || 1
                        );
                        totalAdded++;
                    }
                }
            } catch (err) {
                console.error(`Erro ao processar ${repoUrl}:`, err);
            }
        }

        res.json({ success: true, providersAdded: totalAdded });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor Orion Stream rodando em http://localhost:${PORT}`);
    console.log(`📦 Banco de dados: ${dbPath}`);
});

module.exports = app;
