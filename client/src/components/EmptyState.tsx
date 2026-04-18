type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/60 px-6 py-20 text-center shadow-inner shadow-slate-900/[0.02] backdrop-blur-sm">
      <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">{description}</p> : null}
      {action ? <div className="mt-8">{action}</div> : null}
    </div>
  );
}
