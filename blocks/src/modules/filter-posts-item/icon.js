import * as React from "react";

const SVGComponent = (props) => (
  <svg
    viewBox="0 0 47.8 47.8"
    xmlns="http://www.w3.org/2000/svg"
    xmlnsXlink="http://www.w3.org/1999/xlink"
    {...props}
  >
    <defs>
      <linearGradient
        id="linear-gradient"
        x1="1.3"
        y1="25"
        x2="46.5"
        y2="25"
        gradientTransform="translate(0 48.8) scale(1 -1)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#771fe4" />
        <stop offset="1" stopColor="#4318b6" />
      </linearGradient>
    </defs>
    <g id="Filter_Posts">
      <circle fill="url(#linear-gradient)" cx="23.9" cy="23.8" r="22.6" />
      <path
        fill="#fff"
        d="M18.1,27.6c0-4.3,2.6-8,6.2-9.6l4.7-8.1c.1-.2,0-.5-.4-.6H8.9c-.2,0-.4.4-.2.6l8.3,14.2v11.8q0,.1.1.2l3.3,2.4c0,0,.1,0,.2,0,.2,0,.4-.1.4-.3v-3.5c-1.8-1.9-2.9-4.4-2.9-7.2Z"
      />
      <path
        fill="#fff"
        d="M28.5,21.1c-3.6,0-6.5,2.9-6.5,6.5s2.9,6.5,6.5,6.5,6.5-2.9,6.5-6.5-2.9-6.5-6.5-6.5ZM32.2,28.2h-3v3
        c0,.3-.3.6-.6.6s-.6-.3-.6-.6v-3h-3c-.3,0-.6-.3-.6-.6s.3-.6.6-.6h3v-3
        c0-.3.3-.6.6-.6s.6.3.6.6v3h3c.3,0,.6.3.6.6s-.3.6-.6.6Z"
      />
    </g>
  </svg>
);

export default SVGComponent;
