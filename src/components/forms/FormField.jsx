export default function FormField({ label, error, children }) {
  return (
    <label className="block">
      <span className="label-text">{label}</span>
      {children}
      {error ? <span className="mt-2 block text-xs font-medium text-red-500">{error}</span> : null}
    </label>
  );
}
