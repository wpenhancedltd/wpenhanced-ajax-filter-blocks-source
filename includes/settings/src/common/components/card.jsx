import React from 'react'

export function Card({ className = '', style, children, ...props }) {
  return (
    <div
      className={`p-4 ${className}`}
      style={style}
      {...props}
    >
      {children}
    </div>
  )
}
