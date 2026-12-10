import { LoaderIcon } from './Icons.jsx';

export default function SplitActionButton({
  children,
  icon: Icon,
  loading = false,
  loadingChildren,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button type={type} disabled={disabled} className={className} {...props}>
      <span className="pr-4">{loading ? loadingChildren ?? children : children}</span>
      <span className="flex h-10 w-10 items-center justify-center bg-burnt text-white transition group-hover:bg-burnt-bright">
        {loading ? (
          <LoaderIcon size={16} className="animate-spin" />
        ) : Icon ? (
          <Icon size={16} />
        ) : null}
      </span>
    </button>
  );
}
