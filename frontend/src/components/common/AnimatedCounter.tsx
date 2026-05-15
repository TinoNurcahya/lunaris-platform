import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface Props {
  value: number;
}

export default function AnimatedCounter({ value }: { value: number }) {
  const count = useMotionValue(0);
  const springValue = useSpring(count, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });
  const rounded = useTransform(springValue, (latest) => Math.round(latest));

  useEffect(() => {
    count.set(value);
  }, [count, value]);

  return <motion.span>{rounded}</motion.span>;
}
