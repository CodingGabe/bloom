interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <div className="pt-6 pb-4 px-4">
      <h1 className="text-3xl font-black tracking-tight leading-none">{title}</h1>
      {subtitle && <p className="text-[#8D99AE] font-medium mt-1">{subtitle}</p>}
    </div>
  );
}
