import { useEffect } from "react";

/** Prints in light colours. The pale text of the dark theme would be hard to read on white paper. */
export function useLightPrint(): void {
  useEffect(() => {
    const page = document.documentElement;
    /** The theme from before printing. `null`: the page had none. `undefined`: nothing prints now. */
    let before: string | null | undefined;

    const useLight = () => {
      // A second "beforeprint" must not save our own "light".
      if (before === undefined) before = page.getAttribute("data-theme");
      page.setAttribute("data-theme", "light");
    };
    const putBack = () => {
      if (before === undefined) return;
      if (before === null) page.removeAttribute("data-theme");
      else page.setAttribute("data-theme", before);
      before = undefined;
    };

    window.addEventListener("beforeprint", useLight);
    window.addEventListener("afterprint", putBack);
    return () => {
      window.removeEventListener("beforeprint", useLight);
      window.removeEventListener("afterprint", putBack);
      putBack();
    };
  }, []);
}
