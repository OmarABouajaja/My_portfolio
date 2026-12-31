import { useRef, useState } from "react";
import { motion } from "framer-motion";

// Broad props: supports both button and anchor usage cleanly
type AnchorProps = React.AnchorHTMLAttributes<HTMLAnchorElement>;
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

interface MagneticButtonProps {
  children: React.ReactNode;
  /** Extra classes applied to the inner element */
  className?: string;
  /** The rendered element — defaults to "button" */
  as?: "button" | "a";
  /** Width of the wrapper — "auto" (default) keeps inline sizing; "full" stretches to container */
  fluid?: boolean;
}

type Props = MagneticButtonProps & (AnchorProps | ButtonProps);

export const MagneticButton = ({
  children,
  className = "",
  as: Tag = "button",
  fluid = false,
  ...props
}: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    setPos({
      x: (e.clientX - (left + width / 2)) * 0.14,
      y: (e.clientY - (top + height / 2)) * 0.14,
    });
  };

  const reset = () => setPos({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 160, damping: 18, mass: 0.08 }}
      // fluid = full width (for stacked mobile CTAs), otherwise shrink to content
      className={fluid ? "w-full" : "inline-block"}
    >
      {/* @ts-expect-error – polymorphic element, props are validated by the caller */}
      <Tag className={className} {...props}>
        {children}
      </Tag>
    </motion.div>
  );
};
