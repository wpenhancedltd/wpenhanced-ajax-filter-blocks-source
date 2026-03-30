import * as React from "react";

const SVGComponent = (props) => (
  <svg
    id="Icons"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 47.8 51.8"
    {...props}
  >
    <defs>
      <linearGradient id="linear-gradient" x1="1.6" y1="25.66" x2="46.86" y2="25.66" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#771fe4" />
        <stop offset="1" stopColor="#4318b6" />
      </linearGradient>
    </defs>
    <title>Category-Loop</title>
    <g id="Category_Loop" data-name="Category Loop">
      <circle fill="url(#linear-gradient)" cx="24.23" cy="25.66" r="22.63" />
      <rect fill="#fff" x="10.18" y="12.01" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="20.4" y="12.01" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="30.63" y="11.86" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="10.18" y="21.97" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="20.4" y="21.97" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="30.63" y="21.82" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="10.18" y="31.92" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="20.4" y="31.92" width="7.28" height="7.28" rx="2" />
      <rect fill="#fff" x="30.63" y="31.77" width="7.28" height="7.28" rx="2" />
    </g>
  </svg>
);

export default SVGComponent;