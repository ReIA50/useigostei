-- UseiGostei Partner Router — Migration 002
-- Adiciona article_slug à tabela clicks para rastrear de qual artigo veio o clique
-- Aplicar via Supabase SQL Editor ou psql

ALTER TABLE clicks ADD COLUMN IF NOT EXISTS article_slug VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_clicks_article_slug ON clicks(article_slug);

-- Comentário: article_slug referencia o slug do artigo que gerou o clique
-- Exemplo: 'melhor-fone-bluetooth-2024'
-- Usado para agrupar performance por artigo no dashboard
