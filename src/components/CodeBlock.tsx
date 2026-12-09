export default function CodeBlock({ code, language = "csharp" }: { code: string; language?: string }) {
  return (
    <div className="relative group rounded-xl overflow-hidden border border-green-100 bg-white">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-green-100 bg-green-50">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span className="w-3 h-3 rounded-full bg-white border border-green-300" />
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs" aria-hidden="true">🎄</span>
        </div>
        <span className="text-[10px] text-green-800 uppercase tracking-widest">{language}</span>
      </div>
      {/* Code */}
      <pre className="p-4 overflow-x-auto text-sm leading-relaxed bg-white">
        <code className="text-slate-800">{code}</code>
      </pre>
    </div>
  );
}
