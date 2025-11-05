import { useEffect, useRef } from "react";
import NET from "vanta/dist/vanta.net.min";

export default function Background() {
  const vantaRef = useRef(null);
  useEffect(() => {
    const effect = NET({
      el: vantaRef.current,
      mouseControls: true,
      touchControls: true,
      minHeight: 200.00,
      minWidth: 200.00,
      scale: 1.00,
      scaleMobile: 1.00,
      color: 0x0077ff,
      backgroundColor: 0x000000
    });
    return () => effect.destroy();
  }, []);
  return <div ref={vantaRef} className="w-full h-screen"></div>;
}
