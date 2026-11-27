import Link from "next/link";
import type { ComponentProps } from "react";
import { isPlainLeftClick } from "@/lib/navigation";
import { playNavigate } from "@/lib/sound";

type NavLinkProps = Omit<ComponentProps<typeof Link>, "transitionTypes"> & {
  /** Deeper into the app (leaderboard, tutorial, credits) or back to the game. */
  direction: "forward" | "back";
};

/**
 * An in-app link that slides the next page in from the side it lives on
 * (see PageTransition) and gives the move a short swoosh.
 */
export default function NavLink({ direction, onClick, ...props }: NavLinkProps) {
  return (
    <Link
      {...props}
      transitionTypes={[direction === "forward" ? "nav-forward" : "nav-back"]}
      onClick={(event) => {
        onClick?.(event);
        if (isPlainLeftClick(event)) playNavigate(direction === "forward");
      }}
    />
  );
}
