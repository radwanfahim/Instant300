type Variant = "emerald" | "whatsapp" | "sky" | "outline" | "pill";
type Size = "sm" | "md" | "lg";

interface ActionButtonProps {
  variant?: Variant;
  size?: Size;
  icon?: any;
  badge?: any;
  active?: boolean;
  class?: string;
  children?: any;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  [key: string]: any;
}

const SIZE_STYLES: Record<Size, string> = {
  sm: "text-xs font-bold px-3 py-2 rounded-lg gap-1.5",
  md: "text-xs font-bold px-4 py-2.5 rounded-xl gap-2",
  lg: "text-sm font-semibold px-7 py-3 rounded-xl gap-2",
};

export default function ActionButton(props: ActionButtonProps) {
  const variant = props.variant || "emerald";
  const size = props.size || "md";

  const variantStyles: Record<Variant, string> = {
    emerald:
      "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm border-transparent",
    whatsapp:
      "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border-emerald-200",
    sky: "bg-sky-50 text-sky-700 hover:bg-sky-100 border-sky-200",
    outline:
      "bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm",
    pill: props.active
      ? "bg-emerald-600 text-white shadow-sm border-transparent"
      : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200",
  };

  const baseClass = () =>
    `inline-flex items-center justify-center shrink-0 whitespace-nowrap transition-all duration-150 active:scale-95 cursor-pointer border ${
      variantStyles[variant]
    } ${SIZE_STYLES[size]} ${props.class || ""}`;

  const {
    variant: _v,
    size: _s,
    icon,
    badge,
    active: _a,
    class: _c,
    children,
    href,
    ...rest
  } = props;

  if (href) {
    return (
      <a href={href} class={baseClass()} {...rest}>
        {icon && <span>{icon}</span>}
        <span>{children}</span>
        {badge && <span>{badge}</span>}
      </a>
    );
  }

  return (
    <button type={rest.type || "button"} class={baseClass()} {...rest}>
      {icon && <span>{icon}</span>}
      <span>{children}</span>
      {badge && <span>{badge}</span>}
    </button>
  );
}
