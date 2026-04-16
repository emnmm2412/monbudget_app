import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';

export default function Dashboard({
    auth,
    transactions = [],
    allUsers = [],
    period = 'all',
    currentPeriodStats = { revenus: 0, depenses: 0, solde: 0 },
    revenusMensuels = {},
    depensesMensuels = {},
    categorieDepenses = {}
}) {
    const { flash } = usePage().props;
    const [activePeriod, setActivePeriod] = useState(period);
    const chartRef = useRef(null);
    const pieRef = useRef(null);

    const { data, setData, post: inertiaPost, processing, reset } = useForm({
        description: '',
        amount: '',
        type: 'expense',
        category: '',
    });

    const formatNumber = (num) => parseFloat(num || 0).toLocaleString('fr-FR');

    // 1. LOGIQUE DES GRAPHIQUES (Évolution et Répartition)
    useEffect(() => {
        if (chartRef.current && window.Plotly) {
            Plotly.newPlot(chartRef.current, [
                { x: Object.keys(revenusMensuels), y: Object.values(revenusMensuels), type: 'bar', name: 'Revenus', marker: {color: '#10B981'} },
                { x: Object.keys(depensesMensuels), y: Object.values(depensesMensuels), type: 'bar', name: 'Dépenses', marker: {color: '#EF4444'} }
            ], { barmode: 'group', height: 350, margin: {t:20, b:40, l:50, r:20} }, {responsive: true});
        }
    }, [revenusMensuels, depensesMensuels]);

    useEffect(() => {
        if (pieRef.current && window.Plotly && Object.keys(categorieDepenses).length > 0) {
            Plotly.newPlot(pieRef.current, [{
                values: Object.values(categorieDepenses),
                labels: Object.keys(categorieDepenses),
                type: 'pie',
                hole: 0.4,
                marker: { colors: ['#EF4444','#F59E0B','#10B981','#3B82F6','#8B5CF6'] }
            }], { height: 350, margin: {t:20, b:20, l:10, r:10} }, {responsive: true});
        }
    }, [categorieDepenses]);

    // 2. ACTIONS
    const submitTransaction = (e) => {
        e.preventDefault();
        inertiaPost(route('transactions.store'), { onSuccess: () => reset(), preserveScroll: true });
    };

    const changePeriod = (p) => {
        setActivePeriod(p);
        router.get(route('dashboard'), { period: p }, { preserveState: true, preserveScroll: true });
    };

    return (
        <AuthenticatedLayout user={auth.user} header={<h2 className="font-black text-2xl text-gray-800 uppercase">💰 PLANIFICATION FINANCIÈRE</h2>}>
            <Head title="Tableau de bord" />

            <div className="py-8 bg-gray-50 min-h-screen">
                <div className="max-w-7xl mx-auto px-4 space-y-8">

                    {/* ✅ SECTION NOTIFICATIONS (FLASH) */}
                    {flash?.error && (
                        <div className="bg-red-500 text-white p-4 rounded-2xl mb-6 shadow-lg border-b-4 border-red-700 animate-bounce">
                            <div className="flex items-center">
                                <span className="text-xl mr-3">⚠️</span>
                                <strong className="font-black uppercase text-sm">{flash.error}</strong>
                            </div>
                        </div>
                    )}

                    {flash?.success && (
                        <div className="bg-green-500 text-white p-4 rounded-2xl mb-6 shadow-lg border-b-4 border-green-700">
                            <div className="flex items-center">
                                <span className="text-xl mr-3">✅</span>
                                <strong className="font-black uppercase text-sm">{flash.success}</strong>
                            </div>
                        </div>
                    )}

                    {/* ✅ SECTION 1 : GESTION ÉQUIPE (Uniquement pour l'Admin) */}
                    {auth.user?.role === 'admin' && (
                        <div className="p-6 bg-white shadow-xl rounded-3xl border-t-8 border-indigo-600">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">👥 GESTION ÉQUIPE <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">{allUsers.length}</span></h3>
                                <button onClick={() => router.get(route('users.create'))} className="bg-indigo-600 text-white text-xs font-black py-2 px-4 rounded-xl uppercase tracking-widest active:scale-95">➕ Ajouter membre</button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {allUsers.map((u) => (
                                    <div key={u.id} className="flex items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                        <div className="h-10 w-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-black mr-3 uppercase">{u.name.charAt(0)}</div>
                                        <div className="flex-1">
                                            <p className="text-sm font-black text-gray-800 uppercase">{u.name} {u.role === 'admin' && '👑'}</p>
                                            <p className="text-[10px] text-gray-400">{u.email}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* ✅ SECTION 2 : RÉSUMÉ & FILTRES */}
                    <div className="flex justify-center gap-2">
                        {['all', 'jour', 'semaine', 'mois', 'annee'].map((p) => (
                            <button key={p} onClick={() => changePeriod(p)} className={`px-6 py-2 rounded-xl text-xs font-black uppercase transition-all ${activePeriod === p ? 'bg-indigo-600 text-white shadow-lg scale-105' : 'bg-white text-gray-400 border'}`}>{p}</button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-8 bg-white rounded-3xl shadow-sm border-b-8 border-green-500 text-center"><p className="text-xs font-black text-gray-400 uppercase mb-1">Revenus</p><p className="text-3xl font-black text-green-600">{formatNumber(currentPeriodStats.revenus)} FCFA</p></div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm border-b-8 border-red-500 text-center"><p className="text-xs font-black text-gray-400 uppercase mb-1">Dépenses</p><p className="text-3xl font-black text-red-600">{formatNumber(currentPeriodStats.depenses)} FCFA</p></div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm border-b-8 border-indigo-600 text-center"><p className="text-xs font-black text-gray-400 uppercase mb-1">Solde Net</p><p className="text-3xl font-black text-indigo-700">{formatNumber(currentPeriodStats.solde)} FCFA</p></div>
                    </div>

                    {/* ✅ SECTION 3 : LES DIAGRAMMES */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="p-6 bg-white shadow-xl rounded-3xl text-center">
                            <h3 className="font-black text-gray-800 mb-4 uppercase text-sm tracking-tighter">📊 ÉVOLUTION DES FLUX</h3>
                            <div ref={chartRef} />
                        </div>
                        <div className="p-6 bg-white shadow-xl rounded-3xl text-center">
                            <h3 className="font-black text-gray-800 mb-4 uppercase text-sm tracking-tighter">🥧 RÉPARTITION PAR CATÉGORIE</h3>
                            <div ref={pieRef} />
                        </div>
                    </div>

                    {/* ✅ SECTION 4 : FORMULAIRE ET HISTORIQUE */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="p-8 bg-white shadow-2xl rounded-3xl border-2 border-gray-100">
                            <h3 className="font-black text-gray-800 mb-6 uppercase tracking-widest text-sm text-center">📝 NOUVELLE OPÉRATION</h3>
                            <form onSubmit={submitTransaction} className="space-y-4">
                                <select value={data.type} onChange={e => setData('type', e.target.value)} className="w-full rounded-xl border-gray-200 font-bold">
                                    <option value="expense">🔴 Dépense</option>
                                    <option value="income">🟢 Revenu</option>
                                </select>
                                <input type="text" placeholder="Description" value={data.description} onChange={e => setData('description', e.target.value)} className="w-full rounded-xl border-gray-200" required />
                                <input type="number" placeholder="Montant" value={data.amount} onChange={e => setData('amount', e.target.value)} className="w-full rounded-xl border-gray-200 font-black text-indigo-600" required />
                                <select value={data.category} onChange={e => setData('category', e.target.value)} className="w-full rounded-xl border-gray-200" required>
                                    <option value="">-- Choisir Catégorie --</option>
                                    <option value="Alimentation">🍎 Alimentation</option>
                                    <option value="Transport">🚗 Transport</option>
                                    <option value="Salaire">💰 Salaire</option>
                                    <option value="Loisirs">🎮 Loisirs</option>
                                    <option value="Vêtements">👗 Vêtements</option>
                                    <option value="Loyer_Immobilier">🏠 Loyer / Immobilier</option>
                                    <option value="Famille">❤️ Famille (Papa / Maman)</option>
                                    <option value="Besoins">📦 Besoins Personnels</option>
                                </select>
                                <button type="submit" disabled={processing} className="w-full bg-black text-white font-black py-4 rounded-xl uppercase hover:bg-gray-800 transition-all shadow-lg active:scale-95 disabled:opacity-50">Enregistrer</button>
                            </form>
                        </div>

                        <div className="lg:col-span-2 p-8 bg-white shadow-xl rounded-3xl">
                            <h3 className="font-black text-gray-800 mb-6 uppercase tracking-widest border-b pb-4 text-sm">🕒 DERNIÈRES TRANSACTIONS</h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-[10px] font-black text-gray-400 uppercase border-b">
                                            <th className="pb-4">Description</th>
                                            <th className="pb-4">Catégorie</th>
                                            <th className="pb-4 text-right">Montant</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {transactions.map((t) => (
                                            <tr key={t.id} className="hover:bg-gray-50 group">
                                                <td className="py-4 font-black text-gray-800 uppercase text-xs">{t.description}</td>
                                                <td className="py-4"><span className="text-[9px] font-black px-2 py-1 bg-gray-100 rounded text-gray-500 uppercase">{t.category}</span></td>
                                                <td className={`py-4 text-right font-black text-sm ${t.type === 'expense' ? 'text-red-500' : 'text-green-500'}`}>
                                                    {t.type === 'expense' ? '-' : '+'}{formatNumber(t.amount)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
