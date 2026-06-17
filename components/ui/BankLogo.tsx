import { getBankColor } from '@/lib/utils';

export function BankLogo({ code, size = 36 }: { code: string; size?: number }) {
  const bg = getBankColor(code);
  return (
    <div
      style={{ width: size, height: size, background: bg, fontSize: size * 0.33 }}
      className="flex flex-shrink-0 items-center justify-center rounded-lg font-bold text-white"
    >
      {code[0]}
    </div>
  );
}
