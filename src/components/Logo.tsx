import { useState } from 'react';
import { cn } from '../utils/format';

interface LogoProps {
  size?: number;
  withText?: boolean;
  className?: string;
}

/** Monograma TF com fallback tipográfico dourado caso a imagem não carregue. */
export function Logo({ size = 40, withText = false, className }: LogoProps) {
  const [failed, setFailed] = useState(false);
  const label = 'TEAM FOGAÇA / FITNESS';

  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      {failed ? (
        <span
          role="img"
          aria-label={withText ? undefined : label}
          aria-hidden={withText || undefined}
          className="grid shrink-0 place-items-center rounded-xl border border-line bg-black font-bold tracking-tight text-gradient-gold"
          style={{ width: size, height: size, fontSize: size * 0.45 }}
        >
          TF
        </span>
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}assets/monograma-tf.png`}
          alt={withText ? '' : label}
          width={size}
          height={size}
          onError={() => setFailed(true)}
          className="shrink-0 rounded-xl bg-black object-contain"
          style={{ width: size, height: size }}
        />
      )}
      {withText && (
        <span className="leading-none">
          <span className="block text-[13px] font-bold tracking-[0.22em] text-ivory">TEAM FOGAÇA</span>
          <span className="mt-1 block text-[10px] font-semibold tracking-[0.45em] text-gold">FITNESS</span>
        </span>
      )}
    </span>
  );
}
