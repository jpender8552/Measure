import { useEffect, useState, type ReactNode } from 'react';

/** 100 → 8' 4" */
export function ftIn(inches: number): string {
  const total = Math.round(inches);
  const ft = Math.floor(total / 12), inch = total % 12;
  return ft ? (inch ? `${ft}' ${inch}"` : `${ft}'`) : `${inch}"`;
}

export const n0 = (n: number) => Math.round(n).toLocaleString();
export const n1 = (n: number) => (Math.round(n * 10) / 10).toLocaleString();
export const money = (n: number) => n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });

/** Numeric input that lets you clear the field while typing. */
export function Num({ value, onChange, className, step }: { value: number; onChange: (n: number) => void; className?: string; step?: string }) {
  const [text, setText] = useState(String(value));
  useEffect(() => {
    if (parseFloat(text) !== value && !(text === '' && value === 0)) setText(String(value));
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <input className={className} inputMode="decimal" step={step} value={text}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        setText(e.target.value);
        const n = parseFloat(e.target.value);
        onChange(isFinite(n) ? n : 0);
      }} />
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="fld">{label}{children}</label>;
}

export function Card({ title, right, children }: { title?: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      {(title || right) && <div className="card-h"><h3>{title}</h3>{right}</div>}
      {children}
    </section>
  );
}

/** Destructive action that needs a second tap instead of a browser confirm dialog. */
export function ConfirmBtn({ label, className, onConfirm }: { label: ReactNode; className?: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button className={className} onClick={(e) => { e.stopPropagation(); armed ? onConfirm() : setArmed(true); }}>
      {armed ? 'Tap again to confirm' : label}
    </button>
  );
}
