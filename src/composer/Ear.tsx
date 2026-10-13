// A tell, not a control: the field looks like a listener while it is one. It appears on the press and
// goes with the listening; the sentence beside it carries the meaning, so it is hidden from readers.
export const Ear = ({ live }: { live: boolean }) => (
  <svg className={`ear${live ? ' ear--live' : ''}`} viewBox="0 0 24 24" width="26" height="26" aria-hidden>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M6 11a6 6 0 0 0 12 0" />
    <path d="M12 17v4" />
  </svg>
)
