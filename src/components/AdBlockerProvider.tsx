'use client';

import { useEffect, useCallback, useRef, useState, createContext, useContext } from 'react';
import {
    UBLOCK_AD_DOMAINS,
    UBLOCK_URL_PATTERNS,
    UBLOCK_CSS_SELECTORS,
    UBLOCK_SCRIPT_PATTERNS,
    shouldBlockUrl,
    shouldBlockScript,
    generateBlockingCSS,
} from '@/lib/ublock-filters';

interface AdBlockerProviderProps {
    children: React.ReactNode;
}

interface AdBlockStats {
    scriptsBlocked: number;
    elementsHidden: number;
    requestsBlocked: number;
    popupsBlocked: number;
    totalDomains: number;
}

const AdBlockContext = createContext<AdBlockStats>({
    scriptsBlocked: 0,
    elementsHidden: 0,
    requestsBlocked: 0,
    popupsBlocked: 0,
    totalDomains: UBLOCK_AD_DOMAINS.length,
});

export const useAdBlockStats = () => useContext(AdBlockContext);

export default function AdBlockerProvider({ children }: AdBlockerProviderProps) {
    const [stats, setStats] = useState<AdBlockStats>({
        scriptsBlocked: 0,
        elementsHidden: 0,
        requestsBlocked: 0,
        popupsBlocked: 0,
        totalDomains: UBLOCK_AD_DOMAINS.length,
    });

    const observerRef = useRef<MutationObserver | null>(null);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const processedElementsRef = useRef<WeakSet<Element>>(new WeakSet());

    // Bloquear elemento
    const blockElement = useCallback((element: Element) => {
        if (element instanceof HTMLElement && !processedElementsRef.current.has(element)) {
            processedElementsRef.current.add(element);
            element.style.cssText = 'display:none!important;visibility:hidden!important;height:0!important;width:0!important;overflow:hidden!important;position:absolute!important;pointer-events:none!important;opacity:0!important;';
            element.setAttribute('data-adblock-hidden', 'true');
        }
    }, []);

    // Escanear e remover elementos de anúncios
    const scanAndRemoveAds = useCallback(() => {
        let elementsBlocked = 0;
        let scriptsBlocked = 0;

        // Remover por seletores CSS do uBlock
        UBLOCK_CSS_SELECTORS.forEach(selector => {
            try {
                const elements = document.querySelectorAll(selector);
                elements.forEach(el => {
                    if (!processedElementsRef.current.has(el)) {
                        blockElement(el);
                        elementsBlocked++;
                    }
                });
            } catch {
                // Seletor inválido
            }
        });

        // Verificar iframes
        document.querySelectorAll('iframe').forEach(iframe => {
            const src = iframe.src || iframe.getAttribute('data-src') || '';
            if (shouldBlockUrl(src) && !processedElementsRef.current.has(iframe)) {
                blockElement(iframe);
                elementsBlocked++;
            }
        });

        // Verificar scripts
        document.querySelectorAll('script').forEach(script => {
            const src = script.src || '';
            const content = script.textContent || '';
            if (shouldBlockScript(src, content) && !processedElementsRef.current.has(script)) {
                processedElementsRef.current.add(script);
                script.remove();
                scriptsBlocked++;
            }
        });

        // Verificar links de anúncios
        document.querySelectorAll('a[target="_blank"]').forEach(link => {
            const href = (link as HTMLAnchorElement).href || '';
            if (shouldBlockUrl(href) && !processedElementsRef.current.has(link)) {
                blockElement(link);
                elementsBlocked++;
            }
        });

        // Verificar imagens de tracking (1x1 pixels)
        document.querySelectorAll('img[width="1"], img[height="1"], img[src*="pixel"], img[src*="beacon"]').forEach(img => {
            if (!processedElementsRef.current.has(img)) {
                blockElement(img);
                elementsBlocked++;
            }
        });

        if (elementsBlocked > 0 || scriptsBlocked > 0) {
            setStats(prev => ({
                ...prev,
                elementsHidden: prev.elementsHidden + elementsBlocked,
                scriptsBlocked: prev.scriptsBlocked + scriptsBlocked,
            }));
        }
    }, [blockElement]);

    // ========================================
    // BLOQUEIO DE WINDOW.OPEN (Popups)
    // ========================================
    useEffect(() => {
        const originalOpen = window.open;
        const originalAlert = window.alert;
        const originalConfirm = window.confirm;

        // Bloquear window.open
        window.open = function (url, target, features) {
            const urlString = String(url || '');

            if (!url || shouldBlockUrl(urlString)) {
                console.log('[uBlock] Popup bloqueado:', urlString || '(empty)');
                setStats(prev => ({ ...prev, popupsBlocked: prev.popupsBlocked + 1 }));
                return null;
            }

            return originalOpen.call(window, url, target, features);
        };

        // Bloquear alerts maliciosos
        window.alert = function (message) {
            const msg = String(message || '').toLowerCase();
            const suspiciousWords = ['congratulations', 'winner', 'prize', 'won', 'virus', 'infected', 'hacked', 'bitcoin', 'crypto', 'claim', 'reward'];

            if (suspiciousWords.some(word => msg.includes(word))) {
                console.log('[uBlock] Alert suspeito bloqueado:', message);
                setStats(prev => ({ ...prev, popupsBlocked: prev.popupsBlocked + 1 }));
                return;
            }
            return originalAlert.call(window, message);
        };

        // Bloquear confirms maliciosos
        window.confirm = function (message) {
            const msg = String(message || '').toLowerCase();
            const suspiciousWords = ['leave', 'exit', 'wait', 'don\'t go', 'special offer'];

            if (suspiciousWords.some(word => msg.includes(word))) {
                console.log('[uBlock] Confirm suspeito bloqueado:', message);
                setStats(prev => ({ ...prev, popupsBlocked: prev.popupsBlocked + 1 }));
                return false;
            }
            return originalConfirm.call(window, message);
        };

        return () => {
            window.open = originalOpen;
            window.alert = originalAlert;
            window.confirm = originalConfirm;
        };
    }, []);

    // ========================================
    // BLOQUEIO DE BEFOREUNLOAD
    // ========================================
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (document.activeElement?.tagName === 'IFRAME') {
                e.preventDefault();
                e.returnValue = '';
                setStats(prev => ({ ...prev, requestsBlocked: prev.requestsBlocked + 1 }));
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, []);

    // ========================================
    // INTERCEPTAÇÃO DE FETCH/XHR
    // ========================================
    useEffect(() => {
        // Interceptar fetch
        const originalFetch = window.fetch;
        window.fetch = async function (input, init) {
            const url = typeof input === 'string' ? input : input instanceof Request ? input.url : '';

            if (shouldBlockUrl(url)) {
                console.log('[uBlock] Fetch bloqueado:', url);
                setStats(prev => ({ ...prev, requestsBlocked: prev.requestsBlocked + 1 }));
                return new Response(null, { status: 204 });
            }

            return originalFetch.call(window, input, init);
        };

        // Interceptar XMLHttpRequest
        const originalXHROpen = XMLHttpRequest.prototype.open;
        const originalXHRSend = XMLHttpRequest.prototype.send;

        XMLHttpRequest.prototype.open = function (method: string, url: string | URL, ...args: unknown[]) {
            (this as XMLHttpRequest & { _orion_url?: string })._orion_url = String(url);
            return (originalXHROpen as Function).apply(this, [method, url, ...args]);
        };

        XMLHttpRequest.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
            const url = (this as XMLHttpRequest & { _orion_url?: string })._orion_url || '';

            if (shouldBlockUrl(url)) {
                console.log('[uBlock] XHR bloqueado:', url);
                setStats(prev => ({ ...prev, requestsBlocked: prev.requestsBlocked + 1 }));
                return;
            }

            return originalXHRSend.call(this, body);
        };

        // Interceptar WebSocket (para bloqueio de tracking em tempo real)
        const OriginalWebSocket = window.WebSocket;
        (window as Window & { WebSocket: typeof WebSocket }).WebSocket = class extends OriginalWebSocket {
            constructor(url: string | URL, protocols?: string | string[]) {
                const urlString = String(url);
                if (shouldBlockUrl(urlString)) {
                    console.log('[uBlock] WebSocket bloqueado:', urlString);
                    // Criar conexão dummy que falha imediatamente
                    super('ws://localhost:0');
                    setTimeout(() => this.close(), 0);
                    return;
                }
                super(url, protocols);
            }
        };

        return () => {
            window.fetch = originalFetch;
            XMLHttpRequest.prototype.open = originalXHROpen;
            XMLHttpRequest.prototype.send = originalXHRSend;
            (window as Window & { WebSocket: typeof WebSocket }).WebSocket = OriginalWebSocket;
        };
    }, []);

    // ========================================
    // MUTATION OBSERVER
    // ========================================
    useEffect(() => {
        scanAndRemoveAds();

        observerRef.current = new MutationObserver((mutations) => {
            let shouldScan = false;

            for (const mutation of mutations) {
                for (const node of Array.from(mutation.addedNodes)) {
                    if (node instanceof HTMLElement) {
                        const tag = node.tagName?.toLowerCase();
                        if (tag === 'script' || tag === 'iframe' || tag === 'div' || tag === 'ins' || tag === 'img') {
                            shouldScan = true;
                            break;
                        }
                    }
                }
                if (shouldScan) break;
            }

            if (shouldScan) {
                requestAnimationFrame(scanAndRemoveAds);
            }
        });

        observerRef.current.observe(document.body, {
            childList: true,
            subtree: true,
        });

        intervalRef.current = setInterval(scanAndRemoveAds, 2000);

        return () => {
            observerRef.current?.disconnect();
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [scanAndRemoveAds]);

    // ========================================
    // INJEÇÃO DE CSS
    // ========================================
    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'orion-ublock-styles';
        style.textContent = generateBlockingCSS();
        document.head.appendChild(style);

        return () => {
            document.getElementById('orion-ublock-styles')?.remove();
        };
    }, []);

    // ========================================
    // PROTEÇÃO ANTI-ADBLOCK DETECTION
    // ========================================
    useEffect(() => {
        // Criar elementos falsos que adblock detectors procuram
        const bait = document.createElement('div');
        bait.className = 'adsbox ad-container ads pub_300x250 pub_300x250m pub_728x90 text-ad textAd text_ad text_ads text-ads text-ad-links';
        bait.style.cssText = 'position:absolute!important;left:-10000px!important;top:-10000px!important;width:1px!important;height:1px!important;';
        bait.innerHTML = '&nbsp;';
        document.body.appendChild(bait);

        // Evitar que scripts detectem que o adblock está ativo
        Object.defineProperty(window, 'adsbygoogle', {
            get: () => ({ push: () => { } }),
            set: () => { },
            configurable: false,
        });

        return () => {
            bait.remove();
        };
    }, []);

    return (
        <AdBlockContext.Provider value={stats}>
            {children}
        </AdBlockContext.Provider>
    );
}

// ========================================
// COMPONENTE INDICADOR
// ========================================
export function AdBlockIndicator() {
    const stats = useAdBlockStats();
    const [show, setShow] = useState(false);

    const totalBlocked = stats.scriptsBlocked + stats.elementsHidden + stats.requestsBlocked + stats.popupsBlocked;

    if (totalBlocked === 0) return null;

    return (
        <div className="fixed bottom-4 right-4 z-50">
            <button
                onClick={() => setShow(!show)}
                className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white text-sm font-medium rounded-full shadow-lg transition-all transform hover:scale-105"
            >
                <span className="text-lg">🛡️</span>
                <span className="font-bold">{totalBlocked}</span>
            </button>

            {show && (
                <div className="absolute bottom-14 right-0 w-72 bg-zinc-900/98 backdrop-blur-md rounded-xl border border-zinc-700 shadow-2xl overflow-hidden">
                    <div className="bg-gradient-to-r from-red-600 to-orange-500 p-4">
                        <h3 className="text-white font-bold text-lg flex items-center gap-2">
                            🛡️ Orion uBlock
                        </h3>
                        <p className="text-white/80 text-xs mt-1">
                            Baseado no uBlock Origin
                        </p>
                    </div>

                    <div className="p-4 space-y-3">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-400">Popups bloqueados</span>
                            <span className="text-red-400 font-bold">{stats.popupsBlocked}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-400">Elementos ocultos</span>
                            <span className="text-orange-400 font-bold">{stats.elementsHidden}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-400">Requests bloqueados</span>
                            <span className="text-yellow-400 font-bold">{stats.requestsBlocked}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-zinc-400">Scripts bloqueados</span>
                            <span className="text-purple-400 font-bold">{stats.scriptsBlocked}</span>
                        </div>

                        <div className="pt-3 mt-3 border-t border-zinc-700 space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-white font-medium">Total bloqueado</span>
                                <span className="text-green-400 font-bold text-lg">{totalBlocked}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-zinc-500">Domínios na lista</span>
                                <span className="text-zinc-400">{stats.totalDomains}+</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
