import { ScanLine } from 'lucide-react'
import VerifyCodeBox from '../VerifyCodeBox'

export default function ClaimVerificationCard({ onVerify }) {
  return (
    <div className="card flex h-full flex-col">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-[30%] bg-esg-tint text-forest">
          <ScanLine size={20} strokeWidth={1.75} />
        </div>
        <div>
          <h2 className="text-base font-semibold text-ink">Claim Verification</h2>
          <p className="text-xs text-muted">Confirm a shopper's pickup at the counter.</p>
        </div>
      </div>

      <div className="mt-auto">
        <VerifyCodeBox
          inputLabel="Customer claim code"
          placeholder="CLM-1234"
          buttonLabel="Confirm Pickup"
          normalize={(value) => value.toUpperCase()}
          onSubmit={onVerify}
        />
      </div>
    </div>
  )
}
