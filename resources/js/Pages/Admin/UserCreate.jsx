import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function UserCreate({ auth }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        role: 'user', // Valeur par défaut
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('users.store'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-black text-xl text-gray-800 uppercase tracking-widest">👥 Ajouter un Nouveau Membre</h2>}
        >
            <Head title="Créer Utilisateur" />

            <div className="py-12 bg-gray-50 min-h-screen">
                <div className="max-w-3xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-2xl rounded-3xl border border-gray-100 p-8">

                        <div className="mb-8 flex justify-between items-center">
                            <p className="text-gray-500 text-sm font-bold uppercase tracking-tighter">Formulaire d'enregistrement équipe</p>
                            <Link href={route('dashboard')} className="text-xs font-black text-indigo-600 hover:underline uppercase">← Retour au Dashboard</Link>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            {/* NOM */}
                            <div>
                                <label className="block text-xs font-black text-gray-700 uppercase mb-2">Nom Complet</label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full rounded-2xl border-gray-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm p-4"
                                    placeholder="Ex: Jean Mendy"
                                    required
                                />
                                {errors.name && <div className="text-red-500 text-xs mt-1 font-bold">{errors.name}</div>}
                            </div>

                            {/* EMAIL */}
                            <div>
                                <label className="block text-xs font-black text-gray-700 uppercase mb-2">Adresse Email Professionnelle</label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full rounded-2xl border-gray-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm p-4"
                                    placeholder="exemple@budgetpro.sn"
                                    required
                                />
                                {errors.email && <div className="text-red-500 text-xs mt-1 font-bold">{errors.email}</div>}
                            </div>

                            {/* MOT DE PASSE */}
                            <div>
                                <label className="block text-xs font-black text-gray-700 uppercase mb-2">Mot de passe temporaire</label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full rounded-2xl border-gray-200 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm p-4"
                                    required
                                />
                                {errors.password && <div className="text-red-500 text-xs mt-1 font-bold">{errors.password}</div>}
                            </div>

                            {/* RÔLE */}
                            <div>
                                <label className="block text-xs font-black text-gray-700 uppercase mb-2">Niveau d'accès</label>
                                <select
                                    value={data.role}
                                    onChange={(e) => setData('role', e.target.value)}
                                    className="w-full rounded-2xl border-gray-200 font-bold p-4"
                                >
                                    <option value="user">Utilisateur Simple</option>
                                    <option value="admin">Administrateur</option>
                                </select>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl uppercase shadow-xl transition-all active:scale-95 disabled:opacity-50"
                                >
                                    {processing ? 'Création en cours...' : 'Inscrire le membre'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
