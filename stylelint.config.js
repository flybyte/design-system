// CSS conventions: colour literals only where a token (custom property) is defined; everything else uses var(--fb-*).
export default {
  rules: {
    'declaration-property-value-disallowed-list': [
      { '/^(?!--)/': ['/#[0-9a-fA-F]{3,8}\\b/', '/\\b(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\\(/'] },
      { message: (prop, value) => `"${prop}: ${value}" uses a colour literal. Define or use a token (var(--fb-*)); literals belong only in token definitions.` },
    ],
    'color-named': ['never', { ignoreProperties: ['/^--/'] }],
  },
};
