/**
 * Utilitário para identificar tipo de áudio de conteúdo
 * Analisa nome do arquivo ou URL para determinar se é Dublado ou Legendado
 */

export interface AudioInfo {
    tipo: 'Dublado' | 'Legendado' | 'Original';
    cor: string;
    emoji: string;
}

/**
 * Termos comuns para conteúdo Dublado ou com Áudio em PT
 */
const TERMOS_DUBLADO = [
    /dublado/,
    /dub\b/,
    /dual/,
    /pt-br/,
    /p-br/,
    /portuguese/,
    /ptbr/,
    /audio.?pt/,
    /dub.?pt/,
    /\bpt\b.*audio/,
    /brazilian/,
    /brasil/,
];

/**
 * Termos para Legendado
 */
const TERMOS_LEGENDADO = [
    /legendado/,
    /leg\b/,
    /\bsub\b/,
    /subbed/,
    /softsub/,
    /hardsub/,
    /subtitle/,
    /srt/,
];

/**
 * Analisa o nome do arquivo ou link e retorna informações sobre o áudio
 */
export function identificarAudio(nomeArquivo: string): AudioInfo {
    // Converte para minúsculo para facilitar a busca
    const nome = nomeArquivo.toLowerCase();

    // Verifica primeiro se é dublado
    if (TERMOS_DUBLADO.some(regex => regex.test(nome))) {
        return {
            tipo: 'Dublado',
            cor: 'bg-green-600',
            emoji: '🎙️'
        };
    }

    // Se não for dublado, verifica se é legendado
    if (TERMOS_LEGENDADO.some(regex => regex.test(nome))) {
        return {
            tipo: 'Legendado',
            cor: 'bg-blue-600',
            emoji: '📝'
        };
    }

    // Caso não encontre nada, define como original
    return {
        tipo: 'Original',
        cor: 'bg-zinc-600',
        emoji: '🌍'
    };
}

/**
 * Determina o tipo de áudio baseado nos países de origem
 * Doramas asiáticos geralmente são legendados
 */
export function identificarAudioPorOrigem(originCountry: string[] = []): AudioInfo {
    const paisesLegendados = ['KR', 'JP', 'CN', 'TW', 'TH'];
    const paisesDublados = ['BR'];

    if (originCountry.some(country => paisesDublados.includes(country))) {
        return {
            tipo: 'Dublado',
            cor: 'bg-green-600',
            emoji: '🎙️'
        };
    }

    if (originCountry.some(country => paisesLegendados.includes(country))) {
        return {
            tipo: 'Legendado',
            cor: 'bg-blue-600',
            emoji: '📝'
        };
    }

    return {
        tipo: 'Original',
        cor: 'bg-zinc-600',
        emoji: '🌍'
    };
}

/**
 * Combina análise de nome e origem para melhor precisão
 */
export function identificarAudioCompleto(
    nomeArquivo: string = '',
    originCountry: string[] = []
): AudioInfo {
    // Primeiro tenta identificar pelo nome
    const porNome = identificarAudio(nomeArquivo);

    // Se identificou pelo nome, usa isso
    if (porNome.tipo !== 'Original') {
        return porNome;
    }

    // Se não, usa a origem
    return identificarAudioPorOrigem(originCountry);
}
