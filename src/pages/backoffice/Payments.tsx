import React from 'react';
import { paymentService, PaymentOverviewItem } from '../../services/paymentService';
import Button from '../../components/ui/Button';
import { RefreshCw, Search, ExternalLink, Loader2, Copy } from 'lucide-react';

const humanAmount = (cents?: number | null) => {
  if (typeof cents !== 'number') return '-';
  return (cents / 100).toFixed(2) + '€';
};

const statusBadge = (status?: string) => {
  const base = 'inline-flex px-2 py-0.5 rounded-full text-xs font-semibold';
  switch (status) {
    case 'paid':
    case 'succeeded':
      return <span className={`${base} bg-green-100 text-green-800`}>Payé</span>;
    case 'failed':
    case 'canceled':
      return <span className={`${base} bg-red-100 text-red-800`}>Échoué</span>;
    case 'processing':
    case 'requires_capture':
      return <span className={`${base} bg-yellow-100 text-yellow-800`}>En cours</span>;
    default:
      return <span className={`${base} bg-gray-100 text-gray-800`}>{status || '—'}</span>;
  }
};

const Payments: React.FC = () => {
  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<PaymentOverviewItem[]>([]);
  const [count, setCount] = React.useState(0);
  const [filters, setFilters] = React.useState({
    p_type: 'all' as 'booking' | 'voucher' | 'all',
    status: '' as '' | 'pending' | 'paid' | 'failed',
    q: '',
    include_stripe: true,
  });
  const [stripeModal, setStripeModal] = React.useState<{ open: boolean; data: any | null }>({ open: false, data: null });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await paymentService.getOverview({
        p_type: filters.p_type,
        status: filters.status || undefined,
        q: filters.q || undefined,
        include_stripe: filters.include_stripe,
        limit: 100,
        offset: 0,
      });
      setItems(res.items);
      setCount(res.count);
    } catch (e) {
      console.error(e);
      alert('Erreur lors du chargement des paiements');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const viewStripe = async (piId?: string | null) => {
    if (!piId) return;
    try {
      setStripeModal({ open: true, data: null });
      const data = await paymentService.getStripeDetails(piId);
      setStripeModal({ open: true, data });
    } catch (e) {
      console.error(e);
      alert('Erreur lors de la récupération des détails Stripe');
      setStripeModal({ open: false, data: null });
    }
  };

  const resync = async (it: PaymentOverviewItem) => {
    try {
      await paymentService.resync(it.type, it.entity_id);
      await fetchData();
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la resynchronisation");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">
          Supervision des paiements
          <span className="ml-2 text-sm text-gray-500 font-normal">{loading ? '' : `(${count})`}</span>
        </h1>
        <button
          onClick={fetchData}
          className="inline-flex items-center px-3 py-2 rounded-md bg-white border border-gray-300 shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
          Actualiser
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Type</label>
          <select
            value={filters.p_type}
            onChange={(e) => setFilters((f) => ({ ...f, p_type: e.target.value as any }))}
            className="w-full rounded-md border-gray-300"
          >
            <option value="all">Tous</option>
            <option value="booking">Réservations</option>
            <option value="voucher">Bons cadeaux</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Statut local</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as any }))}
            className="w-full rounded-md border-gray-300"
          >
            <option value="">Tous</option>
            <option value="pending">En attente</option>
            <option value="paid">Payé</option>
            <option value="failed">Échoué</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-gray-500 mb-1">Recherche</label>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 w-4 h-4 text-gray-400" />
            <input
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              onKeyDown={(e) => e.key === 'Enter' && fetchData()}
              placeholder="Client, email, service, numéro de bon…"
              className="w-full rounded-md border-gray-300 pl-8"
            />
          </div>
        </div>
        <div className="flex items-end">
          <label className="inline-flex items-center space-x-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={filters.include_stripe}
              onChange={(e) => setFilters((f) => ({ ...f, include_stripe: e.target.checked }))}
              className="mr-2"
            />
            <span>Comparer avec Stripe</span>
          </label>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <Button
          onClick={fetchData}
          variant="primary"
        >
          Appliquer les filtres
        </Button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut local</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Montant</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service / Bon</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stripe</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {items.map((it) => (
              <tr key={it.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm text-gray-700">{it.type === 'booking' ? 'Réservation' : 'Bon cadeau'}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{it.type === 'booking' ? `#${it.entity_id}` : it.voucher_number || `#${it.entity_id}`}</td>
                <td className="px-4 py-3 text-sm">{statusBadge(it.local_status)}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{humanAmount(it.amount_cents)}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{it.service_name || '—'}</td>
                <td className="px-4 py-3 text-sm text-gray-700">
                  <div className="flex flex-col">
                    <span>{it.customer_name || '—'}</span>
                    <span className="text-gray-400 text-xs">{it.customer_email || '—'}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  {it.stripe_payment_intent_id ? (
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        {statusBadge(it.stripe_status)}
                        {typeof it.stripe_amount === 'number' && (
                          <span className="text-xs text-gray-500">{humanAmount(it.stripe_amount)}</span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 font-mono">
                        <span className="truncate max-w-[180px]" title={it.stripe_payment_intent_id}>
                          {it.stripe_payment_intent_id}
                        </span>
                        <button
                          onClick={() => it.stripe_payment_intent_id && navigator.clipboard.writeText(it.stripe_payment_intent_id)}
                          className="inline-flex items-center justify-center rounded border border-gray-200 px-1.5 py-0.5 text-[11px] text-gray-600 hover:bg-gray-100"
                          title="Copier l'ID"
                          type="button"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-right whitespace-nowrap">
                  <div className="flex items-center justify-end space-x-2">
                    {it.stripe_payment_intent_id && (
                      <button
                        onClick={() => viewStripe(it.stripe_payment_intent_id)}
                        className="inline-flex items-center px-2 py-1 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50"
                        title="Voir Stripe"
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1" /> Détails
                      </button>
                    )}
                    {it.stripe_payment_intent_id && (
                      <button
                        onClick={() => resync(it)}
                        className="inline-flex items-center px-2 py-1 border border-gray-300 rounded-md text-xs text-gray-700 hover:bg-gray-50"
                        title="Resynchroniser"
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1" /> Resync
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-gray-500">Aucun paiement trouvé</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                  <Loader2 className="w-5 h-5 inline-block animate-spin mr-2" /> Chargement...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Stripe modal */}
      {stripeModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full mx-4">
            <div className="flex items-center justify-between px-5 py-3 border-b">
              <h3 className="text-lg font-semibold">Détails Stripe</h3>
              <button onClick={() => setStripeModal({ open: false, data: null })} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            <div className="p-5 overflow-auto max-h-[70vh]">
              {stripeModal.data ? (
                <pre className="text-xs bg-gray-50 p-3 rounded-md border overflow-auto">{JSON.stringify(stripeModal.data, null, 2)}</pre>
              ) : (
                <div className="text-center text-gray-500"><Loader2 className="w-5 h-5 inline-block animate-spin mr-2" /> Chargement des détails Stripe...</div>
              )}
            </div>
            <div className="px-5 py-3 border-t flex justify-end">
              <Button onClick={() => setStripeModal({ open: false, data: null })} variant="secondary">Fermer</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payments;
