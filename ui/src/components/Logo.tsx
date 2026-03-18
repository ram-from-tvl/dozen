import React from 'react';
import { motion } from 'framer-motion';

export const Logo = () => {
  return (
    <motion.svg 
      width="36" 
      height="36" 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      whileHover={{ scale: 1.05, rotate: 5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <defs>
        <linearGradient id="oceanGrad" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0284c7" />
          <stop offset="1" stopColor="#14b8a6" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      
      {/* Sleek water drop / D shape minimalist logo */}
      <path 
        d="M20 15C20 15 50 15 65 15C85 15 90 35 90 50C90 65 85 85 65 85C50 85 20 85 20 85V15Z" 
        stroke="url(#oceanGrad)" 
        strokeWidth="10" 
        strokeLinecap="round" 
        strokeLinejoin="round"
        fill="rgba(2,132,199,0.1)"
      />
      <motion.path 
        d="M45 35C45 35 60 40 60 50C60 60 45 65 45 65" 
        stroke="url(#oceanGrad)" 
        strokeWidth="6" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        filter="url(#glow)"
      />
      
      {/* Fluid wave cut right through */}
      <motion.path 
        d="M 5 60 Q 30 40 50 65 T 95 40" 
        stroke="#14b8a6" 
        strokeWidth="4" 
        fill="none" 
        strokeLinecap="round"
        initial={{ strokeDasharray: 200, strokeDashoffset: 200 }}
        animate={{ strokeDashoffset: 0 }}
        transition={{ duration: 2, ease: "easeInOut", delay: 0.5 }}
      />
    </motion.svg>
  );
};
