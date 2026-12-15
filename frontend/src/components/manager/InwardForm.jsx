import { PackagePlus, Sparkles, AlertCircle } from 'lucide-react'
import { CURRENCY, generateBatchCode, parseLocalDate } from '../../utils/batch'

export default function InwardForm({ form, setForm, products, existingCodes, onSubmit, onReset, submitting }) {
  const selected = products.find((p) => String(p.productId) === String(form.productId))
  const mfg = parseLocalDate(form.mfgDate)
  const exp = parseLocalDate(form.expDate)
  const rangeInvalid = Boolean(mfg && exp && exp <= mfg)
  const codeTaken =
    form.batchCode.trim() !== '' &&
    existingCodes.some((c) => String(c).toUpperCase() === form.batchCode.trim().toUpperCase())

  const handleAuto = () => {
    if (!selected) return
    setForm({ ...form, batchCode: generateBatchCode(selected.sku, form.mfgDate, existingCodes) })
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-[30%] bg-esg-tint text-forest">
          <PackagePlus size={20} strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Inward New Batch</h2>
          <p className="text-xs text-muted">Receive stock and start its freshness clock.</p>
        </div>
      </div>

      <div>
        <label htmlFor="inward-product" className="field-label">Product SKU</label>
        <select
          id="inward-product"
          className="input"
          required
          value={form.productId}
          onChange={(e) => setForm({ ...form, productId: e.target.value })}
        >
          <option value="">Select a product…</option>
          {products.map((p) => (
            <option key={p.productId} value={p.productId}>
              {p.sku} — {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="inward-batch-code" className="field-label">Batch Code</label>
        <div className="relative">
          <input
            id="inward-batch-code"
            className="input num pr-16"
            placeholder="e.g. DAIRY-001-261215"
            required
            autoComplete="off"
            value={form.batchCode}
            onChange={(e) => setForm({ ...form, batchCode: e.target.value })}
          />
          <button
            type="button"
            onClick={handleAuto}
            disabled={!selected}
            title={selected ? 'Generate from SKU and date' : 'Select a product first'}
            className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-1 rounded-lg bg-esg-tint px-2 py-1 text-[11px] font-bold text-forest transition-colors duration-200 hover:bg-forest/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Sparkles size={11} />
            Auto
          </button>
        </div>
        {codeTaken ? (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-danger">
            <AlertCircle size={13} /> This batch code is already in use.
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-muted">Must be unique. Auto uses the SKU and manufacture date.</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inward-quantity" className="field-label">Initial Quantity</label>
          <input
            id="inward-quantity"
            className="input num"
            type="number"
            min="1"
            placeholder="0"
            required
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="inward-cost" className="field-label">Cost Price (per unit)</label>
          <div className="relative">
            <span className="num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">
              {CURRENCY}
            </span>
            <input
              id="inward-cost"
              className="input num pl-8"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              required
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inward-mfg" className="field-label">Manufacture Date</label>
          <input
            id="inward-mfg"
            className="input num"
            type="date"
            required
            value={form.mfgDate}
            onChange={(e) => setForm({ ...form, mfgDate: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="inward-exp" className="field-label">Expiry Date</label>
          <input
            id="inward-exp"
            className="input num"
            type="date"
            required
            min={form.mfgDate || undefined}
            value={form.expDate}
            onChange={(e) => setForm({ ...form, expDate: e.target.value })}
          />
        </div>
      </div>

      {rangeInvalid && (
        <p className="flex items-center gap-1.5 rounded-xl bg-danger-bg px-3 py-2 text-xs text-danger">
          <AlertCircle size={14} /> Expiry date must be after the manufacture date.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <button type="button" onClick={onReset} className="btn-secondary">
          Reset
        </button>
        <button
          type="submit"
          className="btn-primary sm:min-w-40"
          disabled={submitting || rangeInvalid || codeTaken}
        >
          {submitting ? 'Inwarding…' : 'Inward Batch'}
        </button>
      </div>
    </form>
  )
}
