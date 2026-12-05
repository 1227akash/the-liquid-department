'use client';

import { Printer } from 'lucide-react';

export function PrintProposalButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary">
      <span className="flex items-center gap-2">
        <Printer className="w-4 h-4" /> Print / Save PDF Proposal
      </span>
    </button>
  );
}
