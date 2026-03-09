interface CardProps {
  children: React.ReactNode;
  className?: string;
  yellow?: boolean;
}

export default function Card({ children, className = '', yellow = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border-2 border-black p-4 shadow-[4px_4px_0px_0px_#000] ${
        yellow ? 'bg-[#f8f32b]' : 'bg-white'
      } ${className}`}
    >
      {children}
    </div>
  );
}
