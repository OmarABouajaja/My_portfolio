import { motion } from "framer-motion";

interface GlitchTextProps {
  text: string;
  className?: string;
  /** How strong the glitch is — "subtle" | "medium" | "intense" */
  intensity?: "subtle" | "medium" | "intense";
}

/**
 * Renders text with a CSS glitch effect using data-text + pseudo-elements.
 * Hover triggers chromatic-aberration slices via CSS keyframes.
 * Pseudo-elements use the page background to properly mask slices.
 */
export const GlitchText = ({ text, className = "", intensity = "medium" }: GlitchTextProps) => {
  return (
    <span className={`glitch-text glitch-${intensity} relative inline-block`}>
      <span className={`relative z-[1] block ${className}`}>{text}</span>
      <span aria-hidden="true" className="glitch-layer glitch-layer-before">
        {text}
      </span>
      <span aria-hidden="true" className="glitch-layer glitch-layer-after">
        {text}
      </span>
    </span>
  );
};
