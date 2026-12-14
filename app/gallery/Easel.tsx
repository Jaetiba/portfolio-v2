import Image from "next/image";
import s from "./gallery.module.css";

export default function Easel({ src, title }: { src: string; title: string }) {
  return (
    <span className={s.wood}>
      <svg viewBox="0 0 300 560" aria-hidden>
        <path fill="#847F76" d="M139 52h22l8 461h-32z" />
        <path fill="#69655E" d="M155 54h6l8 459h-7z" />
        {[false, true].map((reverse) => (
          <g
            key={String(reverse)}
            transform={reverse ? "translate(300 0) scale(-1 1)" : undefined}
          >
            <path fill="#BFB9AE" d="M126 70h20L45 548H24z" />
            <path fill="#89847A" d="M146 70h6L51 548h-6z" />
            <path stroke="#DCDAD5" strokeWidth="2" d="M127 72 26 546" />
            <path
              stroke="#57554f"
              opacity=".25"
              fill="none"
              d="M137 76 39 538M116 159 85 302M32 534q7-26 19-89M40 514l9-43"
            />
          </g>
        ))}
        <path fill="#9C988F" d="M138 6h27v438h-27z" />
        <path fill="#C7C1B6" d="M137 4h22v437h-22z" />
        <path stroke="#A3A09A" d="M141 8v426M154 7v418" />
        <path fill="#8F8A81" d="M47 450h206v21H47z" />
        <path fill="#BCB6AC" d="M45 448h206v17H45z" />
        <path stroke="#DCDAD5" d="M45 449h206m-200 9h106m16-4h70" />
        {[61, 150, 239].map((x) => (
          <circle key={x} cx={x} cy="457" r="3" fill="#57554F" />
        ))}
      </svg>
      <span className={s.canvas}>
        <Image
          src={"/exhibits/" + src + ".webp"}
          width={478}
          height={980}
          sizes="200px"
          alt={title}
        />
      </span>
      <svg viewBox="0 0 300 560" aria-hidden>
        <path fill="#8E8A83" d="M51 403h39l-22 30H51zm198 0h-39l22 30h17z" />
        <path fill="#BFBAB1" d="M52 408h16v25H52zm180 0h16v25h-16z" />
        <path fill="#DCDAD5" d="M21 393h258l11 9H10z" />
        <path fill="#B4AEA4" d="M10 402h280v15H10z" />
        <path fill="#817C73" d="M10 414h280v4H10z" />
        <path stroke="#DCDAD5" d="M11 403h278M22 409h92m65-2h87" />
        <path fill="#8E8A83" d="M104 45h92v18h-92z" />
        <path fill="#C5BFB5" d="M104 43h92v16h-92zM132 24h36v21h-36z" />
        <circle cx="150" cy="34" r="6" fill="#57554F" />
        <circle cx="148" cy="32" r="2" fill="#A3A09A" />
      </svg>
    </span>
  );
}
