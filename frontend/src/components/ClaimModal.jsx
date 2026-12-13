import { QRCodeSVG } from 'qrcode.react'
import { X, Ticket } from 'lucide-react'

export default function ClaimModal({ reservation, onClose }) {
  if (!reservation) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 relative text-center">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700"
        >
          <X size={20} />
        </button>

        <div className="flex items-center justify-center gap-2 text-brand-700 font-semibold mb-4">
          <Ticket size={20} />
          Reservation Confirmed
        </div>

        <div className="flex justify-center mb-4 p-4 bg-white border-2 border-gray-100 rounded-xl inline-block">
          <QRCodeSVG value={reservation.claimCode} size={180} />
        </div>

        <p className="text-3xl font-mono font-bold tracking-wider text-gray-900 mb-2">
          {reservation.claimCode}
        </p>

        <p className="text-sm text-gray-500 mb-4">
          Present this ticket or code at the cashier counter.
        </p>

        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700">
          <div className="flex justify-between py-0.5">
            <span>Quantity</span>
            <span className="font-medium">{reservation.quantity}</span>
          </div>
          <div className="flex justify-between py-0.5">
            <span>Total</span>
            <span className="font-medium">${Number(reservation.totalAmount).toFixed(2)}</span>
          </div>
        </div>

        <button onClick={onClose} className="btn-primary w-full mt-4">
          Done
        </button>
      </div>
    </div>
  )
}
