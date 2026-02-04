'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

// ==========================================
// TIPOS
// ==========================================

export interface User {
    id: string;
    username: string;
    isAdmin: boolean;
    createdAt: Date;
    lastLogin: Date;
    isBlocked: boolean;
    devices: DeviceInfo[];
}

export interface DeviceInfo {
    id: string;
    deviceName: string;
    browser: string;
    os: string;
    ip: string;
    lastActive: Date;
    isCurrentDevice: boolean;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    allUsers: User[];
    blockUser: (userId: string) => void;
    unblockUser: (userId: string) => void;
    removeDevice: (userId: string, deviceId: string) => void;
}

// ==========================================
// CREDENCIAIS E DADOS (Local Storage)
// ==========================================

const CREDENTIALS = {
    user: { username: 'login', password: 'login123', isAdmin: false },
    admin: { username: 'admin', password: 'admin123', isAdmin: true },
};

const STORAGE_KEYS = {
    currentUser: 'orion_current_user',
    allUsers: 'orion_all_users',
    deviceId: 'orion_device_id',
};

// ==========================================
// CONTEXTO
// ==========================================

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}

// ==========================================
// UTILIDADES
// ==========================================

function generateId(): string {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function getDeviceInfo(): Omit<DeviceInfo, 'id' | 'isCurrentDevice'> {
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';

    let browser = 'Unknown';
    if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Chrome')) browser = 'Chrome';
    else if (ua.includes('Safari')) browser = 'Safari';
    else if (ua.includes('Edge')) browser = 'Edge';

    let os = 'Unknown';
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac')) os = 'macOS';
    else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';

    return {
        deviceName: `${browser} em ${os}`,
        browser,
        os,
        ip: '192.168.x.x', // IP local simulado
        lastActive: new Date(),
    };
}

function getOrCreateDeviceId(): string {
    if (typeof window === 'undefined') return '';

    let deviceId = localStorage.getItem(STORAGE_KEYS.deviceId);
    if (!deviceId) {
        deviceId = generateId();
        localStorage.setItem(STORAGE_KEYS.deviceId, deviceId);
    }
    return deviceId;
}

// ==========================================
// PROVIDER
// ==========================================

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Carregar usuários do localStorage
    useEffect(() => {
        const loadData = () => {
            try {
                // Carregar usuário atual
                const savedUser = localStorage.getItem(STORAGE_KEYS.currentUser);
                if (savedUser) {
                    const parsed = JSON.parse(savedUser);
                    // Verificar se não está bloqueado
                    if (!parsed.isBlocked) {
                        setUser({
                            ...parsed,
                            createdAt: new Date(parsed.createdAt),
                            lastLogin: new Date(parsed.lastLogin),
                            devices: parsed.devices?.map((d: DeviceInfo) => ({
                                ...d,
                                lastActive: new Date(d.lastActive),
                            })) || [],
                        });
                    }
                }

                // Carregar todos os usuários
                const savedAllUsers = localStorage.getItem(STORAGE_KEYS.allUsers);
                if (savedAllUsers) {
                    const parsed = JSON.parse(savedAllUsers);
                    setAllUsers(parsed.map((u: User) => ({
                        ...u,
                        createdAt: new Date(u.createdAt),
                        lastLogin: new Date(u.lastLogin),
                        devices: u.devices?.map((d: DeviceInfo) => ({
                            ...d,
                            lastActive: new Date(d.lastActive),
                        })) || [],
                    })));
                }
            } catch (error) {
                console.error('Erro ao carregar dados de autenticação:', error);
            }
            setIsLoading(false);
        };

        loadData();
    }, []);

    // Salvar usuários no localStorage
    const saveAllUsers = useCallback((users: User[]) => {
        localStorage.setItem(STORAGE_KEYS.allUsers, JSON.stringify(users));
        setAllUsers(users);
    }, []);

    const saveCurrentUser = useCallback((u: User | null) => {
        if (u) {
            localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(u));
        } else {
            localStorage.removeItem(STORAGE_KEYS.currentUser);
        }
        setUser(u);
    }, []);

    // Login
    const login = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
        await new Promise(resolve => setTimeout(resolve, 500)); // Simular delay

        // Verificar credenciais
        let isValidUser = false;
        let isAdmin = false;

        if (username === CREDENTIALS.user.username && password === CREDENTIALS.user.password) {
            isValidUser = true;
            isAdmin = false;
        } else if (username === CREDENTIALS.admin.username && password === CREDENTIALS.admin.password) {
            isValidUser = true;
            isAdmin = true;
        }

        if (!isValidUser) {
            return { success: false, error: 'Usuário ou senha inválidos' };
        }

        const deviceId = getOrCreateDeviceId();
        const deviceInfo = getDeviceInfo();

        // Verificar se usuário já existe na lista
        let existingUser = allUsers.find(u => u.username === username);

        if (existingUser) {
            // Verificar se está bloqueado
            if (existingUser.isBlocked) {
                return { success: false, error: 'Esta conta está bloqueada. Contate o administrador.' };
            }

            // Atualizar dispositivo existente ou adicionar novo
            const deviceIndex = existingUser.devices.findIndex(d => d.id === deviceId);

            if (deviceIndex >= 0) {
                existingUser.devices[deviceIndex] = {
                    ...existingUser.devices[deviceIndex],
                    ...deviceInfo,
                    lastActive: new Date(),
                    isCurrentDevice: true,
                };
            } else {
                existingUser.devices.push({
                    id: deviceId,
                    ...deviceInfo,
                    lastActive: new Date(),
                    isCurrentDevice: true,
                });
            }

            // Marcar outros dispositivos como não atuais
            existingUser.devices = existingUser.devices.map(d => ({
                ...d,
                isCurrentDevice: d.id === deviceId,
            }));

            existingUser.lastLogin = new Date();

            // Atualizar lista
            const updatedUsers = allUsers.map(u =>
                u.id === existingUser!.id ? existingUser! : u
            );
            saveAllUsers(updatedUsers);
            saveCurrentUser(existingUser);
        } else {
            // Criar novo usuário
            const newUser: User = {
                id: generateId(),
                username,
                isAdmin,
                createdAt: new Date(),
                lastLogin: new Date(),
                isBlocked: false,
                devices: [{
                    id: deviceId,
                    ...deviceInfo,
                    lastActive: new Date(),
                    isCurrentDevice: true,
                }],
            };

            const updatedUsers = [...allUsers, newUser];
            saveAllUsers(updatedUsers);
            saveCurrentUser(newUser);
        }

        return { success: true };
    }, [allUsers, saveAllUsers, saveCurrentUser]);

    // Logout
    const logout = useCallback(() => {
        const deviceId = getOrCreateDeviceId();

        if (user) {
            // Remover dispositivo atual
            const updatedUser = {
                ...user,
                devices: user.devices.filter(d => d.id !== deviceId),
            };

            const updatedUsers = allUsers.map(u =>
                u.id === user.id ? updatedUser : u
            );
            saveAllUsers(updatedUsers);
        }

        saveCurrentUser(null);
    }, [user, allUsers, saveAllUsers, saveCurrentUser]);

    // Bloquear usuário
    const blockUser = useCallback((userId: string) => {
        const updatedUsers = allUsers.map(u =>
            u.id === userId ? { ...u, isBlocked: true } : u
        );
        saveAllUsers(updatedUsers);

        // Se o usuário bloqueado é o atual, fazer logout
        if (user?.id === userId) {
            saveCurrentUser(null);
        }
    }, [allUsers, user, saveAllUsers, saveCurrentUser]);

    // Desbloquear usuário
    const unblockUser = useCallback((userId: string) => {
        const updatedUsers = allUsers.map(u =>
            u.id === userId ? { ...u, isBlocked: false } : u
        );
        saveAllUsers(updatedUsers);
    }, [allUsers, saveAllUsers]);

    // Remover dispositivo
    const removeDevice = useCallback((userId: string, deviceId: string) => {
        const updatedUsers = allUsers.map(u => {
            if (u.id === userId) {
                return {
                    ...u,
                    devices: u.devices.filter(d => d.id !== deviceId),
                };
            }
            return u;
        });
        saveAllUsers(updatedUsers);
    }, [allUsers, saveAllUsers]);

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            isLoading,
            login,
            logout,
            allUsers,
            blockUser,
            unblockUser,
            removeDevice,
        }}>
            {children}
        </AuthContext.Provider>
    );
}
