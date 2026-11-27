import { ViewTransition } from "react";

/**
 * Slides a page in or out when a link tagged `nav-forward` or `nav-back`
 * navigates (see the page-transition styles in globals.css). Any other
 * transition, such as the browser's own back button, swaps instantly.
 *
 * Wraps each page rather than the layout: the layout persists across
 * navigations, so its enter and exit never fire.
 */
const DIRECTION = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "none",
};

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ViewTransition enter={DIRECTION} exit={DIRECTION} default="none">
      {children}
    </ViewTransition>
  );
}
