/* eslint-disable @next/next/no-img-element */
export function Empty({ img, title, text, children }: { img: string; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <img src={`/illustrations/${img}.svg`} alt="" className="mb-6 h-36 w-auto" />
      <h3 className="text-lg font-black">{title}</h3>
      {text && <p className="mt-1 max-w-sm font-semibold text-muted">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
