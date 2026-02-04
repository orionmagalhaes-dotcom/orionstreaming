import { NextRequest, NextResponse } from 'next/server';

// Proxy para buscar APIs externas (contornar CORS)
export async function GET(request: NextRequest) {
    const url = request.nextUrl.searchParams.get('url');

    if (!url) {
        return NextResponse.json({ error: 'URL não fornecida' }, { status: 400 });
    }

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/html, */*',
                'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
                'Referer': 'https://orionstream.com/',
            },
        });

        const contentType = response.headers.get('content-type') || '';

        if (contentType.includes('application/json')) {
            const data = await response.json();
            return NextResponse.json(data);
        } else {
            const text = await response.text();

            // Tentar parsear como JSON
            try {
                const data = JSON.parse(text);
                return NextResponse.json(data);
            } catch {
                // Retornar como texto
                return NextResponse.json({ html: text });
            }
        }
    } catch (error) {
        console.error('Erro no proxy:', error);
        return NextResponse.json({ error: 'Falha ao buscar conteúdo' }, { status: 500 });
    }
}
