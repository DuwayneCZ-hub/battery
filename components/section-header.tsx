// 区块头模式（设计规范 Level 2 section_archetype）：Label → Title → Subtitle，左对齐
interface SectionHeaderProps {
  label: string;
  title: string;
  subtitle?: string;
}

export function SectionHeader({ label, title, subtitle }: SectionHeaderProps) {
  return (
    <div>
      <span className="section-label">{label}</span>
      <h2 className="mt-1 text-base font-semibold">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
    </div>
  );
}
