import { useId } from "react";

const drawings = [
  "M42 67h236v142H42z M42 105h236 M66 87h8m12 0h8m12 0h8 M68 132h68v49H68z M162 135h84m-84 22h54m-54 22h71",
  "M104 68 48 137l56 70 M216 68l56 69-56 70 M187 63l-54 150 M141 137h38",
  "M57 86c0-47 206-47 206 0v112c0 47-206 47-206 0z M57 86c0 47 206 47 206 0 M57 123c0 47 206 47 206 0 M57 160c0 47 206 47 206 0",
];

export default function ProcessSignal({ active, className }: { active: number; className: string }) {
  const id = useId();
  return <svg className={className} viewBox="0 0 320 274" aria-hidden="true">
    <defs>
      <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="3.25" height="3.25" fill="#d3ef8d" />
      </pattern>
    </defs>
    <path d="M12 52V21h31m234 0h31v31m0 170v31h-31m-234 0H12v-31" fill="none" stroke="#72947a" />
    {drawings.map((drawing, index) => <path
      key={drawing} data-active={index === active} d={drawing}
      stroke={`url(#${id})`} strokeWidth={index === 0 ? 17 : 20} strokeLinejoin="round"
      fill="none" vectorEffect="non-scaling-stroke"
    />)}
  </svg>;
}
