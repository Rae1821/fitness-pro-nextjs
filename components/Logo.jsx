// The logo drawn in the current accent color (the SVG is used as a mask),
// so it always matches the color the user picked
const Logo = ({ className = "size-7" }) => (
  <span
    aria-hidden
    className={`inline-block shrink-0 bg-primary ${className}`}
    style={{
      WebkitMask: "url(/assets/images/logo.svg) center / contain no-repeat",
      mask: "url(/assets/images/logo.svg) center / contain no-repeat",
    }}
  />
);

export default Logo;
