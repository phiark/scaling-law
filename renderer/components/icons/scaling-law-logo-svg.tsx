import React from "react";

const ScalingLawLogo = ({ ...rest }) => (
  <svg
    viewBox="0 0 256 256"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Scaling Law logo"
    {...rest}
  >
    <rect width="256" height="256" rx="52" fill="#0F172A" />
    <rect
      x="12"
      y="12"
      width="232"
      height="232"
      rx="42"
      stroke="#334155"
      strokeWidth="4"
    />
    <text
      x="45"
      y="164"
      fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
      fontSize="104"
      fontWeight="800"
      fill="#A5B4FC"
    >
      S
    </text>
    <text
      x="137"
      y="164"
      fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
      fontSize="104"
      fontWeight="800"
      fill="#22D3EE"
    >
      L
    </text>
  </svg>
);

export default ScalingLawLogo;
