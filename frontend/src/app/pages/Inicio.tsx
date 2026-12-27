import { Box } from "@mui/material";

// Loader tipo burbuja: punto central + anillo que se expande
export const LoaderBurbuja = ({
  size = 18,
  color = "#C0392B",
}: {
  size?: number;
  color?: string;
}) => (
  <Box
    sx={{
      width: size,
      height: size,
      position: "relative",
      display: "inline-block",
      // Punto central
      "&::before": {
        content: '""',
        position: "absolute",
        inset: "35%", // tamaño del punto respecto al total
        borderRadius: "50%",
        bgcolor: color,
      },
      // Anillo que se expande y desaparece
      "&::after": {
        content: '""',
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        border: `2px solid ${color}`,
        animation: "burbuja 1.2s ease-out infinite",
      },
      "@keyframes burbuja": {
        "0%": { transform: "scale(0.3)", opacity: 1 },
        "100%": { transform: "scale(1)", opacity: 0 },
      },
    }}
  />
);

// Loader tomografía: 16 electrodos en anillo, par de inyección girando
export const LoaderTomografia = ({
  size = 200,
  color = "#C0392B",
}: {
  size?: number;
  color?: string;
}) => {
  const electrodos = Array.from({ length: 16 }, (_, i) => {
    const angulo = (i * 360) / 16 - 90; // arranca arriba
    const rad = (angulo * Math.PI) / 180;
    return {
      x: 50 + 42 * Math.cos(rad),
      y: 50 + 42 * Math.sin(rad),
    };
  });

  return (
    <Box
      sx={{
        width: size,
        height: size,
        "& .giro": {
          transformOrigin: "50px 50px",
          animation: "girar 2.4s linear infinite",
        },
        "& .giro-inverso": {
          transformOrigin: "50px 50px",
          animation: "girar-inverso 6s linear infinite",
        },
        "@keyframes girar": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "@keyframes girar-inverso": {
          from: { transform: "rotate(360deg)" },
          to: { transform: "rotate(0deg)" },
        },
      }}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        {/* Anillo base */}
        <circle cx="50" cy="50" r="42" fill="none" stroke="#D9D9D9" strokeWidth="1" />

        {/* Anillo interno punteado, gira al revés */}
        <g className="giro-inverso">
          <circle
            cx="50"
            cy="50"
            r="30"
            fill="none"
            stroke={color}
            strokeWidth="1"
            strokeDasharray="3 5"
            opacity="0.5"
          />
        </g>

        {/* Los 16 electrodos fijos */}
        {electrodos.map((e, i) => (
          <circle key={i} cx={e.x} cy={e.y} r="2.2" fill="#5B7A99" />
        ))}

        {/* Par de inyección opuesto, girando */}
        <g className="giro">
          <line
            x1="50"
            y1="8"
            x2="50"
            y2="92"
            stroke={color}
            strokeWidth="0.8"
            opacity="0.35"
          />
          <circle cx="50" cy="8" r="3.6" fill={color} />
          <circle cx="50" cy="92" r="3.6" fill={color} />
        </g>

        {/* Centro */}
        <circle cx="50" cy="50" r="2.5" fill={color} />
      </svg>
    </Box>
  );
};

export const Inicio = () => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - 120px)",
      }}
    >
      <LoaderTomografia size={500} />
    </Box>
  );
};