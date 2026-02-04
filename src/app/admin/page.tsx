'use client';

import { useAuth, User, DeviceInfo } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AdminPage() {
    const { user, isAuthenticated, isLoading, allUsers, blockUser, unblockUser, removeDevice, logout } = useAuth();
    const router = useRouter();
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Proteger rota - apenas admin
    useEffect(() => {
        if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, user, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f0f0f]">
                <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!user?.isAdmin) {
        return null;
    }

    const totalDevices = allUsers.reduce((acc, u) => acc + u.devices.length, 0);
    const blockedUsers = allUsers.filter(u => u.isBlocked).length;
    const activeUsers = allUsers.filter(u => !u.isBlocked).length;

    return (
        <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-8 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Painel Administrativo</h1>
                        <p className="text-zinc-400 mt-1">Gerencie usuários e dispositivos</p>
                    </div>
                    <button
                        onClick={() => router.push('/')}
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors"
                    >
                        ← Voltar
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <StatCard
                        title="Total de Usuários"
                        value={allUsers.length}
                        icon="👥"
                        color="purple"
                    />
                    <StatCard
                        title="Usuários Ativos"
                        value={activeUsers}
                        icon="✅"
                        color="green"
                    />
                    <StatCard
                        title="Usuários Bloqueados"
                        value={blockedUsers}
                        icon="🚫"
                        color="red"
                    />
                    <StatCard
                        title="Dispositivos Conectados"
                        value={totalDevices}
                        icon="📱"
                        color="blue"
                    />
                </div>

                {/* Users Table */}
                <div className="bg-zinc-900/50 rounded-2xl border border-zinc-800 overflow-hidden">
                    <div className="p-6 border-b border-zinc-800">
                        <h2 className="text-xl font-semibold text-white">Usuários Registrados</h2>
                    </div>

                    {allUsers.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-zinc-500">Nenhum usuário registrado ainda.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-zinc-800/50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Usuário</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Tipo</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Dispositivos</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-zinc-400 uppercase tracking-wider">Último Login</th>
                                        <th className="px-6 py-4 text-right text-xs font-medium text-zinc-400 uppercase tracking-wider">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-800">
                                    {allUsers.map((u) => (
                                        <tr key={u.id} className="hover:bg-zinc-800/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                                                        {u.username.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-medium">{u.username}</p>
                                                        <p className="text-zinc-500 text-sm">ID: {u.id.slice(0, 8)}...</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${u.isAdmin
                                                        ? 'bg-yellow-500/20 text-yellow-400'
                                                        : 'bg-zinc-700 text-zinc-300'
                                                    }`}>
                                                    {u.isAdmin ? '👑 Admin' : '👤 Usuário'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${u.isBlocked
                                                        ? 'bg-red-500/20 text-red-400'
                                                        : 'bg-green-500/20 text-green-400'
                                                    }`}>
                                                    {u.isBlocked ? '🚫 Bloqueado' : '✅ Ativo'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <button
                                                    onClick={() => setSelectedUser(u)}
                                                    className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                                                >
                                                    <span>📱 {u.devices.length}</span>
                                                    <span className="text-xs">Ver →</span>
                                                </button>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-zinc-400 text-sm">
                                                {new Date(u.lastLogin).toLocaleString('pt-BR')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                {!u.isAdmin && (
                                                    <button
                                                        onClick={() => u.isBlocked ? unblockUser(u.id) : blockUser(u.id)}
                                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${u.isBlocked
                                                                ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                                                                : 'bg-red-600/20 text-red-400 hover:bg-red-600/30'
                                                            }`}
                                                    >
                                                        {u.isBlocked ? 'Desbloquear' : 'Bloquear'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Device Modal */}
                {selectedUser && (
                    <DeviceModal
                        user={selectedUser}
                        onClose={() => setSelectedUser(null)}
                        onRemoveDevice={removeDevice}
                    />
                )}
            </div>
        </div>
    );
}

// Stat Card Component
function StatCard({ title, value, icon, color }: { title: string; value: number; icon: string; color: string }) {
    const colorClasses = {
        purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/30',
        green: 'from-green-500/20 to-green-600/10 border-green-500/30',
        red: 'from-red-500/20 to-red-600/10 border-red-500/30',
        blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30',
    };

    return (
        <div className={`bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]} rounded-xl border p-6`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-zinc-400 text-sm">{title}</p>
                    <p className="text-3xl font-bold text-white mt-1">{value}</p>
                </div>
                <span className="text-4xl">{icon}</span>
            </div>
        </div>
    );
}

// Device Modal Component
function DeviceModal({ user, onClose, onRemoveDevice }: { user: User; onClose: () => void; onRemoveDevice: (userId: string, deviceId: string) => void }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="bg-zinc-900 rounded-2xl border border-zinc-700 w-full max-w-2xl max-h-[80vh] overflow-hidden">
                <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-semibold text-white">Dispositivos de {user.username}</h3>
                        <p className="text-zinc-500 text-sm">{user.devices.length} dispositivo(s) conectado(s)</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
                    >
                        <svg className="w-6 h-6 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 overflow-y-auto max-h-96 space-y-4">
                    {user.devices.length === 0 ? (
                        <p className="text-zinc-500 text-center py-8">Nenhum dispositivo conectado</p>
                    ) : (
                        user.devices.map((device) => (
                            <div
                                key={device.id}
                                className={`p-4 rounded-xl border ${device.isCurrentDevice
                                        ? 'bg-purple-500/10 border-purple-500/30'
                                        : 'bg-zinc-800/50 border-zinc-700'
                                    }`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-lg bg-zinc-700 flex items-center justify-center text-2xl">
                                            {getDeviceIcon(device.os)}
                                        </div>
                                        <div>
                                            <p className="text-white font-medium flex items-center gap-2">
                                                {device.deviceName}
                                                {device.isCurrentDevice && (
                                                    <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs rounded-full">
                                                        Atual
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-zinc-500 text-sm">
                                                {device.browser} • {device.os}
                                            </p>
                                            <p className="text-zinc-600 text-xs mt-1">
                                                IP: {device.ip} • Último acesso: {new Date(device.lastActive).toLocaleString('pt-BR')}
                                            </p>
                                        </div>
                                    </div>

                                    {!device.isCurrentDevice && (
                                        <button
                                            onClick={() => onRemoveDevice(user.id, device.id)}
                                            className="px-3 py-1.5 bg-red-600/20 text-red-400 hover:bg-red-600/30 rounded-lg text-sm transition-colors"
                                        >
                                            Remover
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

function getDeviceIcon(os: string): string {
    if (os.includes('Windows')) return '💻';
    if (os.includes('Mac') || os.includes('macOS')) return '🖥️';
    if (os.includes('Linux')) return '🐧';
    if (os.includes('Android')) return '📱';
    if (os.includes('iOS')) return '📱';
    return '🖥️';
}
