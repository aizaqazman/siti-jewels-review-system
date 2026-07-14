export default function Loading({ text = "Loading..." }) {
  return (
    <div className="flex items-center gap-3 text-emerald-900">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-900 border-t-transparent" />
      <p className="font-medium">{text}</p>
    </div>
  );
}