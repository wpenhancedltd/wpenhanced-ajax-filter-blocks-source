import * as React from "react";

const SVGComponent = (props) => (
  <svg
    id="Icons"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 47.8 51.8"
    {...props}
  >
    <defs>
      <linearGradient
        id="linear-gradient"
        x1="0.97"
        y1="25.66"
        x2="46.23"
        y2="25.66"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#771fe4" />
        <stop offset="1" stopColor="#4318b6" />
      </linearGradient>
    </defs>
    <title>Filter-Posts</title>
    <g id="Filter_Posts" data-name="Filter Posts">
      <circle fill="url(#linear-gradient)" cx="23.6" cy="25.66" r="22.63" />
      <g id="fILTER">
        <path
          fill="#fff"
          d="M33.78,12.6,25.49,26.8v.12L25.74,41a.38.38,0,0,1-.63.25l-3.27-2.39c-.12-.12-.12-.12-.12-.25V26.8L13.43,12.6c-.13-.25,0-.62.25-.62H33.4C33.78,12.1,33.9,12.35,33.78,12.6Z"
        />
      </g>
    </g>
  </svg>
);

export default SVGComponent;