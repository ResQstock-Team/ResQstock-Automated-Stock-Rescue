const STATUS_STYLES = {
  ACTIVE: 'bg-green-100 text-green-800 border-green-300',
  WARNING: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  CRITICAL: 'bg-orange-100 text-orange-800 border-orange-300',
  DONATION_READY: 'bg-purple-100 text-purple-800 border-purple-300',
  EXPIRED: 'bg-red-100 text-red-800 border-red-300',
  DEPLETED: 'bg-gray-100 text-gray-600 border-gray-300',
  PENDING: 'bg-blue-100 text-blue-800 border-blue-300',
  FULFILLED: 'bg-green-100 text-green-800 border-green-300',
  CANCELLED: 'bg-gray-100 text-gray-600 border-gray-300',
  ALLOCATED: 'bg-blue-100 text-blue-800 border-blue-300',
  COLLECTED: 'bg-green-100 text-green-800 border-green-300',
}

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 border-gray-300'
  return (
    <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${style}`}>
      {status?.replace('_', ' ')}
    </span>
  )
}
